from datetime import datetime, timedelta
from hashlib import sha256
from uuid import uuid4

import jwt
from fastapi import APIRouter, Depends, HTTPException, Response, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, EmailStr, Field
from pwdlib import PasswordHash
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.infrastructure.database import AdminSession, User, session_factory

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])
security = HTTPBearer()
passwords = PasswordHash.recommended()


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(min_length=8, max_length=128)
    new_password: str = Field(min_length=12, max_length=128)


def db():
    factory = session_factory()
    if factory is None:
        raise HTTPException(503, "Database is not configured")
    with factory() as session:
        yield session


def make_token(user: User):
    settings = get_settings()
    now = datetime.utcnow()
    expires = now + timedelta(hours=8)
    raw = str(uuid4())
    token = jwt.encode(
        {"sub": user.id, "jti": raw, "iat": now, "exp": expires, "iss": settings.jwt_issuer},
        settings.jwt_secret,
        algorithm="HS256",
    )
    return token, raw, expires


def decode_token(token: str) -> dict:
    settings = get_settings()
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret,
            algorithms=["HS256"],
            issuer=settings.jwt_issuer,
            options={"require": ["exp", "iat", "iss", "sub", "jti"]},
        )
    except jwt.PyJWTError:
        raise HTTPException(401, "Invalid or expired session") from None
    if not isinstance(payload.get("sub"), str) or not isinstance(payload.get("jti"), str):
        raise HTTPException(401, "Invalid or expired session")
    return payload


def current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    session: Session = Depends(db),
) -> User:
    payload = decode_token(credentials.credentials)
    token_hash = sha256(payload["jti"].encode()).hexdigest()
    active = session.scalar(
        select(AdminSession).where(
            AdminSession.token_hash == token_hash,
            AdminSession.revoked_at.is_(None),
            AdminSession.expires_at > datetime.utcnow(),
        )
    )
    user = session.get(User, payload["sub"])
    if not active or not user or not user.is_active:
        raise HTTPException(401, "Session is no longer active")
    return user


@router.post("/login")
def login(request: LoginRequest, response: Response, session: Session = Depends(db)):
    user = session.scalar(select(User).where(User.email == request.email.lower()))
    if not user or not user.is_active or not passwords.verify(request.password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid email or password")
    token, jti, expires = make_token(user)
    session.add(
        AdminSession(
            user_id=user.id,
            token_hash=sha256(jti.encode()).hexdigest(),
            expires_at=expires,
        )
    )
    session.commit()
    response.headers["Cache-Control"] = "no-store"
    response.headers["Pragma"] = "no-cache"
    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_at": expires.isoformat(),
        "user": {"id": user.id, "email": user.email, "name": user.display_name, "role": user.role},
    }


@router.post("/logout", status_code=204)
def logout(
    response: Response,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    session: Session = Depends(db),
):
    payload = decode_token(credentials.credentials)
    token_hash = sha256(payload["jti"].encode()).hexdigest()
    active = session.scalar(
        select(AdminSession).where(
            AdminSession.token_hash == token_hash,
            AdminSession.revoked_at.is_(None),
        )
    )
    if active:
        active.revoked_at = datetime.utcnow()
        session.commit()
    response.headers["Cache-Control"] = "no-store"


@router.post("/change-password", status_code=204)
def change_password(
    request: ChangePasswordRequest,
    user: User = Depends(current_user),
    session: Session = Depends(db),
):
    if not passwords.verify(request.current_password, user.password_hash):
        raise HTTPException(400, "Current password is incorrect")
    if passwords.verify(request.new_password, user.password_hash):
        raise HTTPException(400, "Choose a different password")
    user.password_hash = passwords.hash(request.new_password)
    session.query(AdminSession).filter(
        AdminSession.user_id == user.id,
        AdminSession.revoked_at.is_(None),
    ).update({AdminSession.revoked_at: datetime.utcnow()})
    session.commit()
