from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, ConfigDict, Field, StringConstraints
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.auth import db
from app.api.products import require_editor
from app.infrastructure.database import SystemSetting

router = APIRouter(prefix="/api/v1/company-sections", tags=["company sections"])
KEY = "published_company_sections"
Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=180)]
Copy = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=3000)]
Photo = Annotated[str, StringConstraints(max_length=400, pattern=r"^(?:/images/company/[a-z0-9-]+\.jpg|https://res\.cloudinary\.com/[\w-]+/image/upload/[\w./-]+)$")]
Phone = Annotated[str, StringConstraints(pattern=r"^[0-9]{10}$")]


class Record(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Entry(Record):
    title: Title
    detail: Title


class About(Record):
    published: bool
    heading: Title
    introduction: Copy
    journeyHeading: Title
    journey: Copy
    image: Photo
    milestones: list[Entry] = Field(max_length=12)


class Proprietor(Record):
    published: bool
    name: Title
    designation: Title
    biography: Copy
    portrait: Photo | None
    education: str = Field(max_length=180)
    experience: list[Entry] = Field(max_length=12)


class FAQ(Record):
    question: Title
    answer: Copy
    published: bool


class Contact(Record):
    address: Copy
    primaryPhone: Phone
    secondaryPhone: str = Field(pattern=r"^(?:[0-9]{10})?$")
    email: str = Field(max_length=254, pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
    whatsapp: Phone
    hours: str = Field(max_length=300)
    directions: str = Field(max_length=400, pattern=r"^(?:https://(?:www\.google\.com/maps|maps\.app\.goo\.gl)/[^\s]*)?$")
    image: Photo
    template: Copy


class Content(Record):
    about: About
    proprietor: Proprietor
    faqs: list[FAQ] = Field(max_length=60)
    contact: Contact


class Update(Record):
    revision: int = Field(ge=0)
    content: Content


def read_snapshot(session: Session):
    row = session.scalar(select(SystemSetting).where(SystemSetting.key == KEY))
    return row.value if row else {"revision": 0, "content": None}


@router.get("")
def public_snapshot(response: Response, session: Session = Depends(db)):
    response.headers["Cache-Control"] = "no-store"
    snapshot = read_snapshot(session)
    if snapshot["content"] is None:
        return snapshot
    content = snapshot["content"]
    return {
        **snapshot,
        "content": {**content, "faqs": [faq for faq in content["faqs"] if faq["published"]]},
    }


@router.get("/editor", dependencies=[Depends(require_editor)])
def editor_snapshot(session: Session = Depends(db)):
    return read_snapshot(session)


@router.put("/editor", dependencies=[Depends(require_editor)])
def publish(update: Update, session: Session = Depends(db)):
    row = session.scalar(select(SystemSetting).where(SystemSetting.key == KEY).with_for_update())
    revision = row.value["revision"] if row else 0
    if update.revision != revision:
        raise HTTPException(409, "Content changed. Reload before publishing.")
    snapshot = {"revision": revision + 1, "content": update.content.model_dump()}
    if row:
        row.value = snapshot
    else:
        session.add(SystemSetting(key=KEY, value=snapshot))
    try:
        session.commit()
    except IntegrityError as error:
        session.rollback()
        raise HTTPException(409, "Content changed. Reload before publishing.") from error
    return snapshot
