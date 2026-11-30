# Module 13 · JWT Login and Registration

This FastAPI calculator adds browser-based registration and sign-in backed by PostgreSQL. The forms validate input in the browser, and the server validates requests with Pydantic and stores passwords as Argon2 hashes. On sign-in, the browser sends the JWT to the protected `/me` endpoint, stores it in `sessionStorage`, and displays a welcome message with the username.

[Docker Hub image](https://hub.docker.com/r/keanek98/module13_is601) · [GitHub Actions runs](https://github.com/kak67-netizen/module13_is601/actions)

## Run the front end locally

Start Docker and run these commands from the repository root in Ubuntu WSL. The app uses port 8000 and PostgreSQL uses port 5432.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt

docker compose up -d --wait db
export DATABASE_URL='postgresql://postgres:postgres@localhost:5432/fastapi_db'
export JWT_SECRET_KEY="$(python -c 'import secrets; print(secrets.token_urlsafe(32))')"

python -c "from app.database import engine; from app.models.calculation import Calculation; Calculation.metadata.create_all(bind=engine)"
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The setup command creates the `users` and `calculations` tables if they are missing. The JWT key is generated for the current terminal session.

1. Open [Create an account](http://127.0.0.1:8000/register). Enter a username, an email address, and a password of at least eight characters. The page confirms that the account was created.
2. Open [Sign in](http://127.0.0.1:8000/login) and use the same email and password. The page displays **Signed in successfully. Welcome, [username]!**
3. Try the same email with an incorrect password. The page displays **Invalid email or password.**

Open [Swagger UI](http://127.0.0.1:8000/docs) for the full API, including the calculator routes.

| Authentication endpoint | Expected response |
| --- | --- |
| `POST /register` | `201 Created` for a new account or `409 Conflict` for a duplicate username or email |
| `POST /login` | `200 OK` with an `access_token` for valid credentials or `401 Unauthorized` for invalid credentials |
| `GET /me` | `200 OK` with the user profile for a valid bearer token or `401 Unauthorized` if the token is missing or invalid |

## Run the Playwright tests

Leave Uvicorn running. Open a second Ubuntu terminal at the repository root and run:

```bash
source .venv/bin/activate
python -m playwright install chromium
python -m pytest tests/e2e/test_auth.py -v
```

The four tests cover successful registration, rejection of a short password, successful sign-in, and rejection of a wrong password for a registered account. A successful run reports `4 passed`. To run the full browser test suite, use `python -m pytest tests/e2e -v`.

## Continuous integration and Docker Hub

The workflow in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) starts PostgreSQL, runs the unit and integration tests, creates the tables for browser testing, and starts Uvicorn with a temporary JWT signing key. It runs the Playwright suite, then builds and scans the Docker image with Trivy. A successful run triggered by a push to `main` publishes `keanek98/module13_is601:latest` using the `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` repository secrets.