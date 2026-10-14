from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import delete, select, update
from sqlalchemy.orm import Session

from app.core.security import hash_token
from app.models.refresh_token import RefreshToken


def store_refresh_token(db: Session, user_id: int, token: str, expires_at: datetime) -> RefreshToken:
    """Stores only the SHA-256 hash of the token."""
    db_token = RefreshToken(
        user_id=user_id,
        token_hash=hash_token(token),
        expires_at=expires_at,
    )
    db.add(db_token)
    db.commit()
    db.refresh(db_token)
    return db_token


def get_refresh_token(db: Session, token: str) -> Optional[RefreshToken]:
    """Finds the DB row for a raw token string (valid or not). Checks are done by the caller."""
    return db.scalar(select(RefreshToken).where(RefreshToken.token_hash == hash_token(token)))


def is_usable(db_token: RefreshToken) -> bool:
    return (not db_token.revoked) and db_token.expires_at > datetime.now(timezone.utc)


def revoke_refresh_token(db: Session, db_token: RefreshToken) -> None:
    db_token.revoked = True
    db.commit()


def revoke_all_user_tokens(db: Session, user_id: int) -> None:
    """Logout from every device, or response to a reused/stolen token."""
    db.execute(
        update(RefreshToken)
        .where(RefreshToken.user_id == user_id, RefreshToken.revoked.is_(False))
        .values(revoked=True)
    )
    db.commit()


def delete_expired_tokens(db: Session) -> int:
    """Housekeeping: removes expired rows. Can be run periodically later."""
    result = db.execute(
        delete(RefreshToken).where(RefreshToken.expires_at < datetime.now(timezone.utc))
    )
    db.commit()
    return result.rowcount