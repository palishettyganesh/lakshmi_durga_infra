"""One-time migration of frontend/public/images into Cloudinary and media_assets.

Run from backend: .\\.venv\\Scripts\\python.exe scripts\\migrate_public_media.py
It is safe to run again: each source path has a stable Cloudinary public id.
"""
from pathlib import Path
import sys

import cloudinary
import cloudinary.uploader
from sqlalchemy import select

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.core.config import get_settings
from app.infrastructure.database import MediaAsset, session_factory


def classify(relative: Path) -> tuple[str, str]:
    parts = relative.parts
    name = relative.stem
    if parts[0] == "services": return "services", f"service-{name}"
    if parts[0] == "products": return "products", f"product-{name}"
    if parts[0] == "company": return "company", f"company-{name}"
    if parts[0] == "clients": return "projects", f"project-{name}"
    if name.startswith("apcpdcl-"): return "comparison", name.replace("apcpdcl-", "apcpdcl-")
    if name == "company-profile-logo": return "hero", "brand-logo"
    if name == "product-category-icons": return "products", "product-category-icons"
    return "products", f"catalogue-{name}"


def main() -> None:
    settings = get_settings()
    if not (settings.cloudinary_cloud_name and settings.cloudinary_api_key and settings.cloudinary_api_secret):
        raise SystemExit("Cloudinary environment variables are not configured.")
    factory = session_factory()
    if factory is None: raise SystemExit("Database is not configured.")
    source = ROOT.parent / "frontend" / "public" / "images"
    if not source.is_dir(): raise SystemExit(f"Image directory is missing: {source}")
    cloudinary.config(cloud_name=settings.cloudinary_cloud_name, api_key=settings.cloudinary_api_key, api_secret=settings.cloudinary_api_secret, secure=True)
    files = [path for path in source.rglob("*") if path.is_file() and path.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}]
    with factory() as session:
        for order, path in enumerate(files):
            relative = path.relative_to(source)
            section, slot_key = classify(relative)
            public_id = "lakshmi-durga/" + relative.with_suffix("").as_posix()
            existing = session.scalar(select(MediaAsset).where(MediaAsset.provider_public_id == public_id))
            result = cloudinary.uploader.upload(str(path), public_id=public_id, overwrite=True, resource_type="image", use_filename=False, unique_filename=False)
            metadata = {"section": section, "slot_key": slot_key, "title": path.stem.replace("-", " ").title(), "alt_text": path.stem.replace("-", " "), "display_order": order, "is_active": True, "source_path": f"/images/{relative.as_posix()}"}
            if existing:
                existing.secure_url = result["secure_url"]; existing.metadata_ = metadata
            else:
                session.add(MediaAsset(provider_public_id=public_id, secure_url=result["secure_url"], media_type="image", metadata_=metadata))
            print(f"Uploaded {relative} -> {section}/{slot_key}")
        session.commit()
    print(f"Migrated {len(files)} images.")


if __name__ == "__main__":
    main()
