# Shop

A small e-commerce app: Django REST API, PostgreSQL, a React storefront, all running in Docker.

## Features

- Product catalog (read-only public API, managed through Django Admin)
- Storefront: home page, product list and detail pages, cart stored in the browser, checkout
- Order creation with server-side pricing and stock locking
- Payment flow behind a replaceable gateway module (a fake gateway is included for development)
- Automatic cancellation of abandoned orders
- CI: lint, format check, migration check, backend tests, frontend lint, tests and build

## Stack

Django 6, Django REST Framework, PostgreSQL 17, Docker Compose, Gunicorn and WhiteNoise for production,
React 19 + TypeScript + Vite, Vitest, Ruff, GitHub Actions.

## Quick start (development)

Requirements: Docker with Compose, and Node.js 22 or newer for the storefront.
Ports `8000` (API), `5173` (storefront) and `5432` must be free.

```
copy .env.example .env
docker compose up --build -d
docker compose exec web python manage.py migrate
docker compose exec web python manage.py createsuperuser
```

On macOS or Linux, use `cp` instead of `copy`. Replace the placeholder values in `.env`, in
particular `DJANGO_SECRET_KEY` and `POSTGRES_PASSWORD`.

Then start the storefront in a second terminal:

```
cd frontend
npm install
npm run dev
```

- Storefront: http://localhost:5173
- API: http://localhost:8000/api/products/
- Admin: http://localhost:8000/admin (add a few active products here first)

Each time you resume work: start Docker Desktop, run `docker compose up -d` from the repository
root, and `npm run dev` from `frontend`.

## Environment variables

| Variable | Purpose |
|---|---|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_HOST`, `POSTGRES_PORT` | Database connection |
| `DJANGO_SECRET_KEY` | Django secret key |
| `DJANGO_DEBUG` | `1` for development, `0` otherwise |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated host names |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | Comma-separated origins, e.g. `https://shop.example.com` |
| `DJANGO_HTTPS` | `1` enables HTTPS redirect, secure cookies and HSTS (only behind a trusted proxy) |
| `MAIL_HOST`, `MAIL_USER`, `MAIL_PASSWORD` | SMTP settings; without `MAIL_HOST` emails are printed to the console |

## API

| Method | Path | Description |
|---|---|---|
| GET | `/api/products/` | List active products (paginated) |
| GET | `/api/products/<slug>/` | Product details |
| POST | `/api/orders/` | Create an order; prices are computed on the server |
| POST | `/api/orders/<id>/pay/` | Start a payment, returns `payment_url` |
| GET | `/api/payments/callback/?Authority=&Status=` | Verify a payment after the gateway redirect |
| GET | `/api/fake-gateway/<authority>/` | Fake gateway page (only when `DJANGO_DEBUG=1`) |

## Development

Backend (from the repository root):

```
pip install -r requirements-dev.txt
ruff check . --fix
ruff format .
docker compose exec web python manage.py test
```

Frontend (from `frontend`):

```
npm run lint
npm test
npm run build
```

Abandoned pending orders (older than 30 minutes) are cancelled by the `cleanup` service, which runs
`python manage.py cancel_stale_orders` every five minutes.

## Production-like run

`docker-compose.prod.yml` runs Gunicorn with WhiteNoise, applies migrations and collects static files on start.

```
copy .env.prod.example .env.prod
docker compose -p shop-prod -f docker-compose.prod.yml up --build -d
```

Fill in `.env.prod` first. Use long random values for `DJANGO_SECRET_KEY` and `POSTGRES_PASSWORD`,
and keep `DJANGO_DEBUG=0`. Run `python manage.py check --deploy` inside the `web` container to review
security warnings. This compose file serves the API and admin only; see the limitations below.

## Project layout

```
catalog/    products: model, serializer, read-only API
orders/     orders, payment views, gateway module, cleanup command
config/     Django settings and root URLs
frontend/   React storefront (src/pages, src/components, src/cart)
```

Payment code lives in `orders/gateway.py`. To use a real gateway, replace the two functions
`request_payment` and `verify_payment` there; the views do not change.

## Workflow

Every change starts as a GitHub Issue, gets its own branch (`feature/<issue>-name`, `fix/...`,
`chore/...`, `docs/...`), uses Conventional Commits, and is merged by pull request with passing CI.

## Status and limitations

This is a learning project and is **not ready for real customers**:

- There is no real payment gateway. The fake gateway only works with `DJANGO_DEBUG=1`, so a production
  deployment cannot take payments yet.
- The production compose file does not serve the storefront, and it provides no reverse proxy, domain or HTTPS.
- Prices are treated as Toman.
- Uploaded product images are served by Django only while developing (`DJANGO_DEBUG=1`). Production needs a reverse proxy such as nginx to serve `/media/`.
- Replaced or deleted product images are not removed from disk, and images are served at their original size (up to 2 MB).
- Error messages from the API are in English.
- There are no end-to-end tests that drive the full purchase through a browser.