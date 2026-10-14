from app.core.database import SessionLocal
from app.schemas.user import UserCreate
from app import service
from app.core.security import create_refresh_token

users = service.user_service
tokens = service.refresh_token_service

db = SessionLocal()


def cleanup():
    db.rollback()
    for ident in ("test@mail.com", "testuser", "testuser2"):
        leftover = users.get_user_by_identifier(db, ident)
        if leftover:
            users.delete_user(db, leftover)


cleanup()  # start clean

try:
    u = users.create_user(db, UserCreate(username="TestUser", email="Test@Mail.com", password="Test@1234"))
    print("created:", u.id, u.username, u.email, u.role)

    print("login username:", bool(users.authenticate_user(db, "testuser", "Test@1234")))
    print("login email   :", bool(users.authenticate_user(db, "TEST@mail.com", "Test@1234")))
    print("wrong password:", bool(users.authenticate_user(db, "testuser", "nope")))

    users.update_user(db, u, {"username": "TestUser2"})
    users.update_user_role(db, u, "admin")
    print("updated:", u.username, u.role)

    tok, exp = create_refresh_token(u.id)
    row = tokens.store_refresh_token(db, u.id, tok, exp)
    print("usable:", tokens.is_usable(tokens.get_refresh_token(db, tok)))
    tokens.revoke_refresh_token(db, row)
    print("usable after revoke:", tokens.is_usable(tokens.get_refresh_token(db, tok)))

    users.delete_user(db, u)
    print("deleted:", users.get_user(db, u.id) is None)
finally:
    cleanup()
    db.close()