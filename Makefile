.PHONY: infra-up infra-down frontend-dev backend-dev worker-dev dev lint typecheck test

infra-up:
	docker compose up -d postgres redis

infra-down:
	docker compose down

frontend-dev:
	cd slipdf-frontend && npm run dev

backend-dev:
	cd slipdf-backend && DJANGO_SETTINGS_MODULE=slipdf.settings.dev python manage.py runserver 0.0.0.0:8000

worker-dev:
	cd slipdf-backend && DJANGO_SETTINGS_MODULE=slipdf.settings.dev python -m celery -A slipdf.celery:app worker --loglevel=info

dev:
	@echo "Start services in separate terminals:"
	@echo "  1. make infra-up"
	@echo "  2. make backend-dev"
	@echo "  3. make worker-dev"
	@echo "  4. make frontend-dev"

lint:
	cd slipdf-frontend && npm run lint
	cd slipdf-backend && python -m ruff check .

typecheck:
	cd slipdf-frontend && npm run typecheck
	cd slipdf-backend && python -m mypy .

test:
	cd slipdf-frontend && npm run test
	cd slipdf-backend && python -m pytest
