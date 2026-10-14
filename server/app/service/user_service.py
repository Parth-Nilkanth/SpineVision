from typing import Optional, Sequence

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.models.user import User
from app.schemas.user import UserCreate

# Used to keep login timing similar whether or not the user exists
_DUMMY_HASH = hash_password("dummy-password-for-timing")


# ---------- Read ----------
def get_user(db: Session, user_id: int) -> Optional[User]:
    return db.get(User, user_id)


def get_user_by_email(db: Session, email: str) -> Optional[User]:
    return db.scalar(select(User).where(User.email == email.lower()))


def get_user_by_username(db: Session, username: str) -> Optional[User]:
    return db.scalar(select(User).where(User.username == username.lower()))


def get_user_by_identifier(db: Session, identifier: str) -> Optional[User]:
    """Login identifier can be an email or a username. Usernames can't contain '@'."""
    if "@" in identifier:
        return get_user_by_email(db, identifier)
    return get_user_by_username(db, identifier)


def get_users(db: Session, skip: int = 0, limit: int = 50) -> Sequence[User]:
    return db.scalars(select(User).order_by(User.id).offset(skip).limit(limit)).all()


# ---------- Create ----------
def create_user(db: Session, data: UserCreate, role: str = "user") -> User:
    user = User(
        username=data.username.lower(),
        email=data.email.lower(),
        hashed_password=hash_password(data.password),
        role=role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


# ---------- Update ----------
def update_user(db: Session, user: User, changes: dict) -> User:
    """
    changes: dict of fields to change, e.g. from UserUpdate.model_dump(exclude_unset=True).
    A 'password' key is hashed and stored as hashed_password.
    """
    if "username" in changes and changes["username"] is not None:
        user.username = changes["username"].lower()
    if "email" in changes and changes["email"] is not None:
        user.email = changes["email"].lower()
    if "password" in changes and changes["password"] is not None:
        user.hashed_password = hash_password(changes["password"])

    db.commit()
    db.refresh(user)
    return user


def update_user_role(db: Session, user: User, role: str) -> User:
    user.role = role
    db.commit()
    db.refresh(user)
    return user


# ---------- Delete ----------
def delete_user(db: Session, user: User) -> None:
    db.delete(user)  # refresh tokens are removed too (cascade)
    db.commit()


# ---------- Auth ----------
def authenticate_user(db: Session, identifier: str, password: str) -> Optional[User]:
    user = get_user_by_identifier(db, identifier)
    if user is None:
        verify_password(password, _DUMMY_HASH)  # burn the same time as a real check
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user