import io
import re
from datetime import datetime

import cloudinary
import cloudinary.uploader
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.auth import current_user, db
from app.api.products import require_editor
from app.core.config import get_settings
from app.infrastructure.database import MediaAsset, User

router = APIRouter(prefix="/api/media", tags=["media"])
VALID_SECTIONS = {"hero", "about", "services", "products", "gallery", "projects", "location", "company", "clients", "comparison"}
VALID_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_BYTES = 5 * 1024 * 1024


def clean_section(section: str) -> str:
    value = section.strip().lower()
    if value not in VALID_SECTIONS:
        raise HTTPException(422, "Choose a valid media section")
    return value


def record(asset: MediaAsset) -> dict:
    data = asset.metadata_ or {}
    return {
        "id": asset.id, "section": data.get("section", "gallery"), "slot_key": data.get("slot_key"),
        "title": data.get("title", ""), "alt_text": data.get("alt_text", ""),
        "cloudinary_url": asset.secure_url, "cloudinary_public_id": asset.provider_public_id,
        "display_order": int(data.get("display_order", 0)), "is_active": bool(data.get("is_active", True)),
        "source_path": data.get("source_path"),
        "updated_at": asset.updated_at.isoformat() if asset.updated_at else None,
    }


def configure_cloudinary() -> None:
    settings = get_settings()
    if not (settings.cloudinary_cloud_name and settings.cloudinary_api_key and settings.cloudinary_api_secret):
        raise HTTPException(503, "Cloudinary is not configured on the server")
    cloudinary.config(cloud_name=settings.cloudinary_cloud_name, api_key=settings.cloudinary_api_key, api_secret=settings.cloudinary_api_secret, secure=True)


async def save_upload(image: UploadFile, section: str) -> dict:
    if image.content_type not in VALID_TYPES:
        raise HTTPException(422, "Use a JPEG, PNG, or WebP image")
    content = await image.read(MAX_BYTES + 1)
    if not content or len(content) > MAX_BYTES:
        raise HTTPException(413, "Choose an image up to 5 MB")
    configure_cloudinary()
    try:
        return cloudinary.uploader.upload(io.BytesIO(content), folder=f"lakshmi-durga/{section}", resource_type="image", use_filename=True, unique_filename=True, overwrite=False)
    except Exception as exc:
        raise HTTPException(502, "The media store could not save this image") from exc


@router.get("")
def list_media(section: str | None = None, slot_key: str | None = None, session: Session = Depends(db)):
    rows = session.scalars(select(MediaAsset).where(MediaAsset.media_type == "image")).all()
    result = [record(row) for row in rows]
    result = [item for item in result if item["is_active"] and (not section or item["section"] == section) and (not slot_key or item["slot_key"] == slot_key)]
    return sorted(result, key=lambda item: (item["display_order"], item["updated_at"] or ""))


@router.get("/editor", dependencies=[Depends(require_editor)])
def list_media_editor(session: Session = Depends(db)):
    rows = session.scalars(select(MediaAsset).where(MediaAsset.media_type == "image")).all()
    return sorted((record(row) for row in rows), key=lambda item: (item["section"], item["display_order"], item["title"]))


@router.post("/upload", dependencies=[Depends(require_editor)])
async def upload_media(image: UploadFile = File(...), section: str = Form(...), slot_key: str = Form(""), title: str = Form(""), alt_text: str = Form(""), display_order: int = Form(0), is_active: bool = Form(True), user: User = Depends(current_user), session: Session = Depends(db)):
    section = clean_section(section)
    uploaded = await save_upload(image, section)
    asset = MediaAsset(owner_id=user.id, provider_public_id=uploaded["public_id"], secure_url=uploaded["secure_url"], media_type="image", metadata_={"section": section, "slot_key": slot_key.strip() or None, "title": title.strip(), "alt_text": alt_text.strip(), "display_order": display_order, "is_active": is_active})
    session.add(asset); session.commit(); session.refresh(asset)
    return record(asset)


@router.patch("/{asset_id}", dependencies=[Depends(require_editor)])
async def update_media(asset_id: str, image: UploadFile | None = File(None), section: str | None = Form(None), slot_key: str | None = Form(None), title: str | None = Form(None), alt_text: str | None = Form(None), display_order: int | None = Form(None), is_active: bool | None = Form(None), session: Session = Depends(db)):
    asset = session.get(MediaAsset, asset_id)
    if not asset or asset.media_type != "image": raise HTTPException(404, "Media item was not found")
    meta = dict(asset.metadata_ or {}); target_section = clean_section(section) if section is not None else meta.get("section", "gallery")
    old_id = asset.provider_public_id
    if image is not None:
        uploaded = await save_upload(image, target_section); asset.provider_public_id = uploaded["public_id"]; asset.secure_url = uploaded["secure_url"]
    for key, value in {"section": target_section, "slot_key": slot_key.strip() or None if slot_key is not None else meta.get("slot_key"), "title": title.strip() if title is not None else meta.get("title", ""), "alt_text": alt_text.strip() if alt_text is not None else meta.get("alt_text", ""), "display_order": display_order if display_order is not None else meta.get("display_order", 0), "is_active": is_active if is_active is not None else meta.get("is_active", True)}.items(): meta[key] = value
    asset.metadata_ = meta; session.commit(); session.refresh(asset)
    if image is not None:
        try: cloudinary.uploader.destroy(old_id, resource_type="image", invalidate=True)
        except Exception: pass
    return record(asset)


@router.delete("/{asset_id}", dependencies=[Depends(require_editor)], status_code=204)
def delete_media(asset_id: str, session: Session = Depends(db)):
    asset = session.get(MediaAsset, asset_id)
    if not asset or asset.media_type != "image": raise HTTPException(404, "Media item was not found")
    configure_cloudinary()
    try: cloudinary.uploader.destroy(asset.provider_public_id, resource_type="image", invalidate=True)
    except Exception as exc: raise HTTPException(502, "The media store could not delete this image") from exc
    session.delete(asset); session.commit()
