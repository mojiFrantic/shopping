# Shop

A small e-commerce app: Django REST API, PostgreSQL, a React storefront, all running in Docker.

## Features

- Product catalog (read-only public API, managed through Django Admin)
- Cart (stored in the browser)
- Order creation with server-side pricing and stock locking
- Payment flow behind a replaceable gateway module (a fake gateway is included for development)
- Automatic cancellation of abandoned orders
- CI: lint, format check, migration check, tests, frontend lint and build

## Stack

Django 6, Django REST Framework, PostgreSQL 17, Docker Compose, React 19 + TypeScript + Vite, Ruff, GitHub Actions.

## Quick start

Requirements: Docker with Compose, and Node.js 22 or newer for the frontend.

```
copy .env.example .env
docker compose up --build -d
docker compose exec web python manage.py migrate
docker compose exec web python manage.py createsuperuser
```

On macOS or Linux, use `cp` instead of `copy`. Before sharing the project anywhere, replace the values in `.env`. In particular, set a real `DJANGO_SECRET_KEY`.

Then start the storefront:

```
cd frontend
npm install
npm run dev
```

- Storefront: http://localhost:5173
- API: http://localhost:8000/api/products/
- Admin: http://localhost:8000/admin (add a few active products here first)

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

```
pip install -r requirements-dev.txt
ruff check . --fix
ruff format .
docker compose exec web python manage.py test
```

Frontend (run inside `frontend`):

```
npm run lint
npm run build
```

Abandoned pending orders (older than 30 minutes) are cancelled by the `cleanup` service, which runs
`python manage.py cancel_stale_orders` every five minutes.

## Project layout

```
catalog/    products: model, serializer, read-only API
orders/     orders, payment views, gateway module
config/     Django settings and root URLs
frontend/   React storefront
```

Payment code lives in `orders/gateway.py`. To use a real gateway, replace the two functions
`request_payment` and `verify_payment` there; the views do not change.

## Workflow

Every change starts as a GitHub Issue, gets its own branch (`feature/<issue>-name`, `fix/...`,
`chore/...`, `docs/...`), uses Conventional Commits, and is merged by pull request with passing CI.

## Status and limitations

This is a learning project and is **not production-ready**:

- Prices are treated as Toman.
- The fake gateway keeps payment state in the process cache, so it only works with a single worker.
- Production settings (`DEBUG`, `ALLOWED_HOSTS`, static files, an application server) are not configured yet.
- Error messages from the API are in English.
- The frontend has no automated tests.