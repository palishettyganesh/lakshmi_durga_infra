from typing import Annotated

import base64
import binascii
import hashlib
import json
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import urlopen

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field, StringConstraints, model_validator
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.auth import current_user, db
from app.core.config import get_settings
from app.infrastructure.database import SystemSetting, User

router = APIRouter(prefix="/api/v1/products", tags=["products"])
setting_key = "product_catalogue"
ImagePath = Annotated[
    str,
    StringConstraints(
        pattern=r"^(?:/images/products/[a-zA-Z0-9._-]+|https://res\.cloudinary\.com/[\w-]+/image/upload/[\w./-]+)$",
        max_length=400,
    ),
]


class ProductEntry(BaseModel):
    slug: Annotated[str, StringConstraints(pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$", max_length=100)]
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=160)]
    description: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1200)]
    visible: bool
    image: ImagePath | None = None


class CatalogueUpdate(BaseModel):
    revision: int = Field(ge=0)
    products: list[ProductEntry] = Field(min_length=1, max_length=100)

    @model_validator(mode="after")
    def ensure_unique_slugs(self):
        if len({item.slug for item in self.products}) != len(self.products):
            raise ValueError("Product slugs must be unique")
        return self


def require_editor(user: User = Depends(current_user)):
    if user.role not in {"owner", "editor"}:
        raise HTTPException(403, "Only catalogue editors can publish changes")


@router.get("")
def read_catalogue(response: Response, session: Session = Depends(db)):
    response.headers["Cache-Control"] = "no-store"
    saved = session.scalar(select(SystemSetting).where(SystemSetting.key == setting_key))
    return saved.value if saved else {"revision": 0, "products": []}


@router.put("", dependencies=[Depends(require_editor)])
def publish_catalogue(update: CatalogueUpdate, session: Session = Depends(db)):
    saved = session.scalar(
        select(SystemSetting).where(SystemSetting.key == setting_key).with_for_update()
    )
    revision = saved.value["revision"] if saved else 0
    if update.revision != revision:
        raise HTTPException(409, "The catalogue changed. Reload it before publishing again.")

    value = {
        "revision": revision + 1,
        "products": [item.model_dump(exclude_none=True) for item in update.products],
    }
    if saved:
        saved.value = value
    else:
        session.add(SystemSetting(key=setting_key, value=value))
    try:
        session.commit()
    except IntegrityError as exc:
        session.rollback()
        raise HTTPException(409, "The catalogue changed. Reload it before publishing again.") from exc
    return value


class ImageUpload(BaseModel):
    data: str = Field(max_length=2_800_000)


@router.post("/editor/image", dependencies=[Depends(require_editor)])
def upload_product_image(upload: ImageUpload):
    try:
        image = base64.b64decode(upload.data, validate=True)
    except (ValueError, binascii.Error) as exc:
        raise HTTPException(422, "Invalid image data") from exc

    if len(image) > 2 * 1024 * 1024:
        raise HTTPException(413, "Choose an image under 2 MB")
    if image.startswith(b"\xff\xd8\xff"):
        media_type = "image/jpeg"
    elif image.startswith(b"\x89PNG\r\n\x1a\n"):
        media_type = "image/png"
    elif image.startswith(b"RIFF") and image[8:12] == b"WEBP":
        media_type = "image/webp"
    else:
        raise HTTPException(422, "Use a JPEG, PNG, or WebP image")

    settings = get_settings()
    if not (settings.cloudinary_cloud_name and settings.cloudinary_api_key and settings.cloudinary_api_secret):
        raise HTTPException(503, "Cloudinary must be configured to upload product images")

    timestamp = str(int(time.time()))
    folder = "lakshmi-durga-products"
    signature = hashlib.sha1(
        (f"folder={folder}&timestamp={timestamp}" + settings.cloudinary_api_secret).encode()
    ).hexdigest()
    payload = urlencode({
        "file": f"data:{media_type};base64,{upload.data}",
        "folder": folder,
        "api_key": settings.cloudinary_api_key,
        "timestamp": timestamp,
        "signature": signature,
    }).encode()
    try:
        with urlopen(f"https://api.cloudinary.com/v1_1/{settings.cloudinary_cloud_name}/image/upload", data=payload, timeout=15) as response:
            result = json.load(response)
        return {"path": result["secure_url"]}
    except HTTPError as exc:
        try:
            detail = json.load(exc).get("error", {}).get("message", "Cloudinary rejected the image upload")
        except (ValueError, KeyError):
            detail = "Cloudinary rejected the image upload"
        raise HTTPException(502, detail) from exc
    except (URLError, TimeoutError, KeyError, ValueError) as exc:
        raise HTTPException(502, "The media store could not save this image") from exc
