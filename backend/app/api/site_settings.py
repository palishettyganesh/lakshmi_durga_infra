from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.auth import db
from app.api.products import require_editor
from app.infrastructure.database import SystemSetting

router = APIRouter(prefix="/api/v1/site-settings", tags=["site settings"])
FOOTER_KEY = "published_footer_settings"


class FooterLink(BaseModel):
    label: str = Field(min_length=1, max_length=80)
    href: str = Field(pattern=r"^/[a-z0-9/-]*$", max_length=180)


class FooterSocials(BaseModel):
    instagram: str = Field(default="", pattern=r"^(?:https://\S+)?$", max_length=500)
    facebook: str = Field(default="", pattern=r"^(?:https://\S+)?$", max_length=500)
    youtube: str = Field(default="", pattern=r"^(?:https://\S+)?$", max_length=500)
    linkedin: str = Field(default="", pattern=r"^(?:https://\S+)?$", max_length=500)
    other: str = Field(default="", pattern=r"^(?:https://\S+)?$", max_length=500)


class FooterSettings(BaseModel):
    tagline: str = Field(min_length=1, max_length=240)
    copyright: str = Field(min_length=1, max_length=180)
    explore: list[FooterLink] = Field(min_length=1, max_length=10)
    journey: list[FooterLink] = Field(min_length=1, max_length=10)
    socials: FooterSocials = Field(default_factory=FooterSocials)


class FooterUpdate(BaseModel):
    revision: int = Field(ge=0)
    footer: FooterSettings


DEFAULT_FOOTER = {
    "tagline": "Thoughtful interiors. Distinctive spaces. Designed around the way you live.",
    "copyright": "Lakshmi Durga Interiors. All rights reserved.",
    "explore": [
        {"label": "Our studio", "href": "/about"},
        {"label": "Services", "href": "/services"},
        {"label": "Our work", "href": "/projects"},
        {"label": "Gallery", "href": "/gallery"},
    ],
    "journey": [
        {"label": "Design process", "href": "/process"},
        {"label": "Products", "href": "/products"},
        {"label": "Consultation", "href": "/book-consultation"},
        {"label": "My projects", "href": "/my-projects"},
    ],
    "socials": {
        "instagram": "https://www.instagram.com/interiorslakshmidurga?cnvx=ZGUzd2hrZXgzaGpm",
        "facebook": "https://www.facebook.com/share/1CaERTLUwU/",
        "youtube": "https://www.youtube.com/@lakshmidurgainteriors6795",
        "linkedin": "",
        "other": "",
    },
}


def snapshot(session: Session):
    row = session.scalar(select(SystemSetting).where(SystemSetting.key == FOOTER_KEY))
    if not row:
        return {"revision": 0, "footer": DEFAULT_FOOTER}
    footer = row.value["footer"]
    return {
        **row.value,
        "footer": {
            **DEFAULT_FOOTER,
            **footer,
            "socials": {**DEFAULT_FOOTER["socials"], **footer.get("socials", {})},
        },
    }


@router.get("/footer")
def read_footer(response: Response, session: Session = Depends(db)):
    response.headers["Cache-Control"] = "no-store"
    return snapshot(session)


@router.put("/footer", dependencies=[Depends(require_editor)])
def update_footer(update: FooterUpdate, session: Session = Depends(db)):
    row = session.scalar(select(SystemSetting).where(SystemSetting.key == FOOTER_KEY).with_for_update())
    revision = row.value["revision"] if row else 0
    if update.revision != revision:
        raise HTTPException(409, "Footer settings changed. Reload before saving.")
    value = {"revision": revision + 1, "footer": update.footer.model_dump()}
    if row:
        row.value = value
    else:
        session.add(SystemSetting(key=FOOTER_KEY, value=value))
    try:
        session.commit()
    except IntegrityError as exc:
        session.rollback()
        raise HTTPException(409, "Footer settings changed. Reload before saving.") from exc
    return value
