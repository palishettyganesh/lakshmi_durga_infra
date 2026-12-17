"""Create the first TiDB-backed admin account once.

Run only after `alembic upgrade head` and only from the backend directory:
    py -m app.bootstrap_admin
"""
from sqlalchemy import select
from pwdlib import PasswordHash

from app.core.config import get_settings
from app.infrastructure.database import User, session_factory


def main() -> None:
    settings = get_settings()
    email = (settings.bootstrap_admin_email or "").strip().lower()
    password = settings.bootstrap_admin_password or ""
    if not email or len(password) < 12:
        raise SystemExit("Set BOOTSTRAP_ADMIN_EMAIL and a 12+ character BOOTSTRAP_ADMIN_PASSWORD in .env.")

    factory = session_factory()
    if factory is None:
        raise SystemExit("Database configuration is missing.")

    with factory() as session:
        if session.scalar(select(User).where(User.email == email)):
            print("Admin already exists; no password or account was changed.")
            return
        session.add(
            User(
                email=email,
                display_name="System Administrator",
                role="owner",
                is_active=True,
                password_hash=PasswordHash.recommended().hash(password),
            )
        )
        session.commit()
    print("Initial administrator created. Remove BOOTSTRAP_ADMIN_PASSWORD from .env now.")


if __name__ == "__main__":
    main()
