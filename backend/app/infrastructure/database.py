from datetime import datetime
from functools import lru_cache
from uuid import uuid4
from sqlalchemy import DateTime, ForeignKey, JSON, String, Text, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker
from app.core.config import get_settings

class Base(DeclarativeBase): pass
class IdTimestampMixin:
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid4()))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class User(IdTimestampMixin, Base):
    __tablename__ = "users"; email: Mapped[str] = mapped_column(String(255), unique=True, index=True); password_hash: Mapped[str] = mapped_column(String(255)); role: Mapped[str] = mapped_column(String(32)); display_name: Mapped[str] = mapped_column(String(120)); is_active: Mapped[bool] = mapped_column(default=True)
class AdminSession(IdTimestampMixin, Base):
    __tablename__ = "admin_sessions"; user_id: Mapped[str] = mapped_column(ForeignKey("users.id"), index=True); token_hash: Mapped[str] = mapped_column(String(64), unique=True); expires_at: Mapped[datetime] = mapped_column(DateTime); revoked_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
class ServiceCategory(IdTimestampMixin, Base):
    __tablename__ = "service_categories"; name: Mapped[str] = mapped_column(String(120), unique=True); slug: Mapped[str] = mapped_column(String(140), unique=True)
class Service(IdTimestampMixin, Base):
    __tablename__ = "services"; category_id: Mapped[str | None] = mapped_column(ForeignKey("service_categories.id")); name: Mapped[str] = mapped_column(String(160)); slug: Mapped[str] = mapped_column(String(180), unique=True); description: Mapped[str | None] = mapped_column(Text)
class ProjectCategory(IdTimestampMixin, Base):
    __tablename__ = "project_categories"; name: Mapped[str] = mapped_column(String(120), unique=True); slug: Mapped[str] = mapped_column(String(140), unique=True)
class Project(IdTimestampMixin, Base):
    __tablename__ = "projects"; category_id: Mapped[str | None] = mapped_column(ForeignKey("project_categories.id")); customer_id: Mapped[str | None] = mapped_column(ForeignKey("users.id")); title: Mapped[str] = mapped_column(String(200)); status: Mapped[str] = mapped_column(String(32), default="draft"); details: Mapped[dict] = mapped_column(JSON, default=dict)
class MediaAsset(IdTimestampMixin, Base):
    __tablename__ = "media_assets"; owner_id: Mapped[str | None] = mapped_column(ForeignKey("users.id")); provider_public_id: Mapped[str] = mapped_column(String(255), unique=True); secure_url: Mapped[str] = mapped_column(String(2048)); media_type: Mapped[str] = mapped_column(String(32)); metadata_: Mapped[dict] = mapped_column("metadata", JSON, default=dict)
class GalleryAlbum(IdTimestampMixin, Base):
    __tablename__ = "gallery_albums"; title: Mapped[str] = mapped_column(String(160)); slug: Mapped[str] = mapped_column(String(180), unique=True); is_published: Mapped[bool] = mapped_column(default=False)
class GalleryItem(IdTimestampMixin, Base):
    __tablename__ = "gallery_items"; album_id: Mapped[str] = mapped_column(ForeignKey("gallery_albums.id")); asset_id: Mapped[str] = mapped_column(ForeignKey("media_assets.id")); caption: Mapped[str | None] = mapped_column(String(500)); position: Mapped[int] = mapped_column(default=0)
class Enquiry(IdTimestampMixin, Base):
    __tablename__ = "enquiries"; name: Mapped[str] = mapped_column(String(120)); phone: Mapped[str] = mapped_column(String(32)); email: Mapped[str | None] = mapped_column(String(255)); payload: Mapped[dict] = mapped_column(JSON, default=dict); status: Mapped[str] = mapped_column(String(32), default="new")
class Lead(IdTimestampMixin, Base):
    __tablename__ = "leads"; enquiry_id: Mapped[str | None] = mapped_column(ForeignKey("enquiries.id")); assignee_id: Mapped[str | None] = mapped_column(ForeignKey("users.id")); status: Mapped[str] = mapped_column(String(32), default="new"); notes: Mapped[str | None] = mapped_column(Text)
class Appointment(IdTimestampMixin, Base):
    __tablename__ = "appointments"; lead_id: Mapped[str | None] = mapped_column(ForeignKey("leads.id")); starts_at: Mapped[datetime] = mapped_column(DateTime); status: Mapped[str] = mapped_column(String(32), default="requested"); notes: Mapped[str | None] = mapped_column(Text)
class Quotation(IdTimestampMixin, Base):
    __tablename__ = "quotations"; project_id: Mapped[str | None] = mapped_column(ForeignKey("projects.id")); status: Mapped[str] = mapped_column(String(32), default="draft"); currency: Mapped[str] = mapped_column(String(3), default="INR"); terms: Mapped[str | None] = mapped_column(Text)
class QuotationItem(IdTimestampMixin, Base):
    __tablename__ = "quotation_items"; quotation_id: Mapped[str] = mapped_column(ForeignKey("quotations.id")); description: Mapped[str] = mapped_column(String(500)); quantity: Mapped[str] = mapped_column(String(32)); unit: Mapped[str] = mapped_column(String(32)); rate: Mapped[str] = mapped_column(String(32))
class SystemSetting(IdTimestampMixin, Base):
    __tablename__ = "system_settings"; key: Mapped[str] = mapped_column(String(120), unique=True); value: Mapped[dict] = mapped_column(JSON, default=dict)
class AuditLog(IdTimestampMixin, Base):
    __tablename__ = "audit_logs"; actor_id: Mapped[str | None] = mapped_column(ForeignKey("users.id")); action: Mapped[str] = mapped_column(String(120)); entity_type: Mapped[str] = mapped_column(String(80)); entity_id: Mapped[str | None] = mapped_column(String(36)); details: Mapped[dict] = mapped_column(JSON, default=dict)

@lru_cache
def session_factory():
    settings = get_settings()
    return sessionmaker(bind=create_engine(settings.database_url, pool_pre_ping=True, connect_args=settings.database_connect_args))
