import jwt
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.security import (
    REFRESH,
    create_access_token,
    create_refresh_token,
    decode_token,
)
from app.models.user import User
from app.schemas import RefreshRequest, TokenPair, UserCreate, UserOut
from app.service import refresh_token_service, user_service

router = APIRouter(prefix="/auth", tags=["auth"])


def _issue_token_pair(db: Session, user: User) -> TokenPair:
    access = create_access_token(user.id, user.role)
    refresh, expires_at = create_refresh_token(user.id)
    refresh_token_service.store_refresh_token(db, user.id, refresh, expires_at)
    return TokenPair(access_token=access, refresh_token=refresh)


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(data: UserCreate, db: Session = Depends(get_db)):
    if user_service.get_user_by_email(db, data.email):
        raise HTTPException(status.HTTP_409_CONFLICT, "Email already registered")
    if user_service.get_user_by_username(db, data.username):
        raise HTTPException(status.HTTP_409_CONFLICT, "Username already taken")
    try:
        return user_service.create_user(db, data)
    except IntegrityError:  # two requests racing with the same email/username
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "Email or username already exists")


@router.post("/login", response_model=TokenPair)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # form.username can be either an email or a username
    user = user_service.authenticate_user(db, form.username, form.password)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return _issue_token_pair(db, user)


@router.post("/refresh", response_model=TokenPair)
def refresh(body: RefreshRequest, db: Session = Depends(get_db)):
    invalid = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid refresh token",
        headers={"WWW-Authenticate": "Bearer"},
    )

    # 1. signature, expiry and type
    try:
        payload = decode_token(body.refresh_token, REFRESH)
    except jwt.PyJWTError:
        raise invalid

    # 2. must exist in the DB and belong to the same user
    db_token = refresh_token_service.get_refresh_token(db, body.refresh_token)
    if db_token is None or str(db_token.user_id) != payload["sub"]:
        raise invalid

    # 3. reuse of a revoked token: assume theft, kill all sessions
    if db_token.revoked:
        refresh_token_service.revoke_all_user_tokens(db, db_token.user_id)
        raise invalid

    if not refresh_token_service.is_usable(db_token):
        raise invalid

    user = user_service.get_user(db, db_token.user_id)
    if user is None:
        raise invalid

    # 4. rotate: revoke the old token, issue a new pair
    refresh_token_service.revoke_refresh_token(db, db_token)
    return _issue_token_pair(db, user)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(body: RefreshRequest, db: Session = Depends(get_db)):
    db_token = refresh_token_service.get_refresh_token(db, body.refresh_token)
    if db_token is not None and not db_token.revoked:
        refresh_token_service.revoke_refresh_token(db, db_token)


@router.post("/logout-all", status_code=status.HTTP_204_NO_CONTENT)
def logout_all(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    refresh_token_service.revoke_all_user_tokens(db, current_user.id)