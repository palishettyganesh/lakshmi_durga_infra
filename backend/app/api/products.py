from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field, StringConstraints, model_validator
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.auth import current_user, db
from app.infrastructure.database import SystemSetting, User

router = APIRouter(prefix="/api/v1/products", tags=["products"])
setting_key = "product_catalogue"


class ProductEntry(BaseModel):
    slug: Annotated[str, StringConstraints(pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$", max_length=100)]
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=160)]
    description: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1200)]
    visible: bool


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
        "products": [item.model_dump() for item in update.products],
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
