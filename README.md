# Slipdf

Browser-first PDF editing without sign-up friction, upload delays for client-safe operations, or privacy compromises.

## Prerequisites

- Node.js 22+
- npm 10+
- Python 3.12+
- Docker with Compose support

## Local Development

Slipdf uses a hybrid local workflow:

- `slipdf-frontend/` runs natively with Next.js
- `slipdf-backend/` runs natively with Django and Celery
- PostgreSQL and Redis run via `docker compose`

### Environment Setup

1. Copy `slipdf-frontend/.env.example` to `slipdf-frontend/.env.local`
2. Copy `slipdf-backend/.env.example` to `slipdf-backend/.env`
3. Adjust values if your local ports or credentials differ from the defaults

### Install Dependencies

Frontend:

```bash
cd slipdf-frontend
npm install
```

Backend:

```bash
cd slipdf-backend
python -m venv .venv
source .venv/bin/activate
pip install -e .[dev]
```

### Startup Order

Start each process in its own terminal:

```bash
make infra-up
make backend-dev
make worker-dev
make frontend-dev
```

### Canonical Root Commands

- `make infra-up`
- `make infra-down`
- `make backend-dev`
- `make worker-dev`
- `make frontend-dev`
- `make dev`
- `make lint`
- `make typecheck`
- `make test`

`worker-dev` is the canonical native local Celery command and connects to the Redis service started by `infra-up`.
