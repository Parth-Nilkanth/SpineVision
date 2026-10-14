# SpineVision-AI: Backend (server)

REST API for user management and authentication, built with **FastAPI**, **SQLAlchemy 2.0**, **PostgreSQL** and **JWT** (access + refresh tokens).

## Features

- User registration and login (log in with **email or username**)
- JWT authentication with short-lived **access tokens** and long-lived **refresh tokens**
- Refresh tokens are **stored hashed in the database**, so they can be revoked (logout, logout-all)
- **Refresh token rotation** with reuse detection (a reused revoked token revokes all of that user's sessions)
- Password hashing with **bcrypt**
- Role-based access (`admin` / `user`)
- Database migrations with **Alembic**

## Tech stack

| Area | Tool |
|---|---|
| Framework | FastAPI + Uvicorn |
| Database | PostgreSQL (local) |
| ORM / driver | SQLAlchemy 2.0 (sync) + psycopg2 |
| Migrations | Alembic |
| Auth | PyJWT + bcrypt |
| Config | python-dotenv |

## Prerequisites

- **Python 3.10+**
- **PostgreSQL** installed and running locally
- **Git**

## Setup

All commands are run from the `server/` folder.

### 1. Clone the repository and enter the folder

```bash
git clone <repo-url>
cd SpineVision-AI/server
```

### 2. Create and activate a virtual environment

```bash
python -m venv myenv

# Windows
myenv\Scripts\activate

# Linux / macOS
source myenv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Create the PostgreSQL database

```bash
psql -U postgres -c "CREATE DATABASE spinedb;"
```

(Use any database name you like, and use the same name in your `.env`.)

### 5. Create your `.env` file

Create a file named `.env` in the `server/` folder (it is git-ignored, so never commit it):

```env
DATABASE_URL=postgresql+psycopg2://postgres:yourpassword@localhost:5432/spinedb
JWT_SECRET_KEY=replace-with-a-long-random-string
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=7
```

Generate a secure secret key with:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

Notes:
- If your Postgres password contains special characters (`@`, `:`, `/`, `%`, `#`), URL-encode them in `DATABASE_URL` (for example `p@ss` becomes `p%40ss`).
- Quotes around values are not needed.
- `DATABASE_URL` and `JWT_SECRET_KEY` are required. The app will refuse to start without them.

### 6. Apply database migrations

```bash
alembic upgrade head
```

This creates the `users` and `refresh_tokens` tables. Collaborators only need `upgrade head`. The migration files are already committed in `alembic/versions/`.

### 7. Run the server

```bash
uvicorn app.main:app --reload
```

- API: http://127.0.0.1:8000
- Interactive docs (Swagger): http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/health

## API endpoints

### Auth (`/auth`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | none | Create a new user (role is always `user`) |
| POST | `/auth/login` | none | Log in; returns access + refresh token |
| POST | `/auth/refresh` | refresh token in body | Rotate tokens; returns a new pair |
| POST | `/auth/logout` | refresh token in body | Revoke one refresh token |
| POST | `/auth/logout-all` | access token | Revoke all of the user's refresh tokens |

**Register** (JSON):

```json
{ "username": "john_doe", "email": "john@example.com", "password": "StrongPass123" }
```

- Username: 3-50 characters, letters, digits, `_` and `.` only
- Password: at least 8 characters, at most 72 bytes

**Login** uses **form data** (`application/x-www-form-urlencoded`), not JSON:

```bash
curl -X POST http://127.0.0.1:8000/auth/login \
  -d "username=john_doe&password=StrongPass123"
```

The `username` field accepts either the username or the email.

**Calling protected endpoints**: send the access token in a header:

```
Authorization: Bearer <access_token>
```

**Refresh** (JSON):

```json
{ "refresh_token": "<refresh_token>" }
```

### Users (`/users`)

Profile and admin endpoints are planned and not yet implemented.

## Authentication flow

1. The client logs in and receives an **access token** (about 15 minutes) and a **refresh token** (about 7 days).
2. The client sends the access token with each request.
3. When the access token expires, the client calls `/auth/refresh` with the refresh token and receives a **new pair**. The old refresh token is revoked.
4. If a revoked refresh token is presented again, all of that user's sessions are revoked.
5. On logout the refresh token is revoked in the database.

User roles are read from the database on each request, so a role change takes effect immediately.

## Project structure

```
server/
├── alembic/                 # Database migrations
│   ├── versions/            # Migration scripts (commit these)
│   └── env.py               # Alembic config (reads DATABASE_URL, loads models)
├── alembic.ini
├── app/
│   ├── main.py              # FastAPI app entry point
│   ├── core/
│   │   ├── config.py        # Loads .env into a settings object
│   │   ├── database.py      # Engine, session, Base, get_db dependency
│   │   ├── security.py      # Password hashing + JWT helpers
│   │   └── deps.py          # get_current_user, require_admin
│   ├── models/              # SQLAlchemy models (DB tables)
│   │   ├── user.py
│   │   └── refresh_token.py
│   ├── schemas/             # Pydantic schemas (request/response shapes)
│   │   ├── user.py
│   │   └── token.py
│   ├── service/             # Database operations / business logic
│   │   ├── user_service.py
│   │   └── refresh_token_service.py
│   └── routers/             # HTTP endpoints
│       └── auth.py
├── .env                     # Local secrets (not committed)
├── .gitignore
└── requirements.txt
```

**Layer responsibilities:** routers handle HTTP and errors, services talk to the database, `core/security.py` handles cryptography, models define tables, and schemas define API data shapes.

## Working with migrations

When you change a model (add a column, add a table):

```bash
# 1. Generate a migration from your model changes
alembic revision --autogenerate -m "describe the change"

# 2. Review the generated file in alembic/versions/

# 3. Apply it
alembic upgrade head
```

Useful commands:

```bash
alembic current            # Show the current DB revision
alembic history            # List all migrations
alembic downgrade -1       # Undo the last migration
```

If you add a **new model file**, import it in `app/models/__init__.py` so Alembic can detect it.

Always commit the generated migration files so everyone's database stays in sync. After pulling new changes, run `alembic upgrade head`.

## Troubleshooting

| Problem | Likely cause / fix |
|---|---|
| `RuntimeError: Missing required environment variable` | `.env` is missing, in the wrong folder, or lacks `DATABASE_URL` / `JWT_SECRET_KEY`. Run commands from `server/`. |
| `password authentication failed` / `connection refused` | Wrong credentials in `DATABASE_URL`, or PostgreSQL isn't running. |
| `database "spinedb" does not exist` | Create the database (setup step 4) or fix the name in `.env`. |
| `relation "users" does not exist` | Migrations haven't been applied. Run `alembic upgrade head`. |
| `ModuleNotFoundError: No module named 'app'` | Run commands from the `server/` folder, not from inside `app/`. |
| Alembic says "Target database is not up to date" | Run `alembic upgrade head` before generating a new migration. |
| `401` on login from a frontend | `/auth/login` expects form data, not JSON. |
| `422` on register | Check username rules (no `@`) and password length (8+ characters). |

## Security notes

- Never commit `.env` or share your `JWT_SECRET_KEY`. Use a different secret in production.
- Passwords are hashed with bcrypt and refresh tokens are stored only as SHA-256 hashes.
- Use HTTPS in production.