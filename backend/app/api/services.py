from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field, StringConstraints, model_validator
from typing import Annotated, Literal
import base64
import binascii
import hashlib
import json
import time
from urllib.error import URLError
from urllib.parse import urlencode
from urllib.request import urlopen
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.auth import db
from app.api.products import require_editor
from app.core.config import get_settings
from app.infrastructure.database import SystemSetting

router = APIRouter(prefix="/api/v1/service-catalogue", tags=["services"])
key = "individual_service_catalogue"
ShortText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=300)]


class ServicePhoto(BaseModel):
    path: str = Field(pattern=r"^(/images/services/[a-z0-9-]+\.jpg|https://res\.cloudinary\.com/[a-zA-Z0-9_-]+/image/upload/[a-zA-Z0-9_./-]+)$", max_length=400)
    alt: ShortText
    crop: str | None = Field(default=None, pattern=r"^\d{1,2}% \d{1,2}% \d{1,2}% \d{1,2}%$")


class ServiceRecord(BaseModel):
    slug: str = Field(pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$", max_length=100)
    category: Literal[
        "Glass & Aluminium Works", "Ceiling Works", "Structural & Fabrication Works",
        "Interior & Workspace Solutions", "Electrical & Finishing Works",
    ]
    name: ShortText
    description: ShortText
    details: str = Field(min_length=1, max_length=3000)
    offerings: list[ShortText] = Field(min_length=1, max_length=30)
    cover: ServicePhoto | None = None
    gallery: list[ServicePhoto] = Field(default_factory=list, max_length=12)
    published: bool


class ServicesUpdate(BaseModel):
    revision: int = Field(ge=0)
    services: list[ServiceRecord] = Field(max_length=100)
    featured: str | None = None

    @model_validator(mode="after")
    def validate_catalogue(self):
        slugs = {service.slug for service in self.services}
        if len(slugs) != len(self.services):
            raise ValueError("Service slugs must be unique")
        if self.featured and not any(s.slug == self.featured and s.published for s in self.services):
            raise ValueError("The featured service must be published")
        return self


@router.get("")
def get_services(response: Response, session: Session = Depends(db)):
    response.headers["Cache-Control"] = "no-store"
    row = session.scalar(select(SystemSetting).where(SystemSetting.key == key))
    if row is None:
        return {"revision": 0, "services": None, "featured": None}
    return {**row.value, "services": [service for service in row.value["services"] if service["published"]]}


@router.get("/editor", dependencies=[Depends(require_editor)])
def edit_services(session: Session = Depends(db)):
    row = session.scalar(select(SystemSetting).where(SystemSetting.key == key))
    return row.value if row else {"revision": 0, "services": None, "featured": None}


@router.put("/editor", dependencies=[Depends(require_editor)])
def publish_services(update: ServicesUpdate, session: Session = Depends(db)):
    row = session.scalar(select(SystemSetting).where(SystemSetting.key == key).with_for_update())
    revision = row.value["revision"] if row else 0
    if update.revision != revision:
        raise HTTPException(409, "Services changed. Reload before publishing again.")
    value = update.model_dump(exclude_none=True)
    value.update(revision=revision + 1, featured=update.featured)
    if row:
        row.value = value
    else:
        session.add(SystemSetting(key=key, value=value))
    try:
        session.commit()
    except IntegrityError as exc:
        session.rollback()
        raise HTTPException(409, "Services changed. Reload before publishing again.") from exc
    return value


class ImageUpload(BaseModel):
    data: str = Field(max_length=2_800_000)
    alt: ShortText


@router.post("/editor/image", dependencies=[Depends(require_editor)])
def upload_service_image(upload: ImageUpload):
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
        raise HTTPException(503, "Cloudinary must be configured to upload new service images")

    timestamp = str(int(time.time()))
    signature = hashlib.sha1(("timestamp=" + timestamp + settings.cloudinary_api_secret).encode()).hexdigest()
    payload = urlencode({
        "file": f"data:{media_type};base64,{upload.data}",
        "api_key": settings.cloudinary_api_key,
        "timestamp": timestamp,
        "signature": signature,
    }).encode()
    try:
        with urlopen(f"https://api.cloudinary.com/v1_1/{settings.cloudinary_cloud_name}/image/upload", data=payload, timeout=15) as response:
            result = json.load(response)
        return ServicePhoto(path=result["secure_url"], alt=upload.alt).model_dump(exclude_none=True)
    except (URLError, TimeoutError, KeyError, ValueError) as exc:
        raise HTTPException(502, "The media store could not save this image") from exc
