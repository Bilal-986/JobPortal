.PHONY: help up down build logs migrate createsuperuser seed test fmt clean

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-15s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

up: ## Start all services
	docker-compose up -d

down: ## Stop all services
	docker-compose down

build: ## Build all Docker images
	docker-compose build

logs: ## Show logs from all services
	docker-compose logs -f

logs-backend: ## Show backend logs
	docker-compose logs -f backend

logs-frontend: ## Show frontend logs
	docker-compose logs -f frontend

logs-celery: ## Show Celery logs
	docker-compose logs -f celery_worker celery_beat

migrate: ## Run database migrations
	docker-compose exec backend python manage.py migrate

makemigrations: ## Create database migrations
	docker-compose exec backend python manage.py makemigrations

createsuperuser: ## Create Django superuser
	docker-compose exec backend python manage.py createsuperuser

seed: ## Load demo data
	docker-compose exec backend python manage.py load_demo_data

seed-large: ## Load large demo dataset
	docker-compose exec backend python manage.py load_demo_data --count 500

shell: ## Open Django shell
	docker-compose exec backend python manage.py shell

test: ## Run backend tests
	docker-compose exec backend python -m pytest

test-frontend: ## Run frontend tests
	cd frontend && npm test

fmt: ## Format code (backend)
	docker-compose exec backend black .
	docker-compose exec backend isort .
	docker-compose exec backend flake8 .

fmt-frontend: ## Format code (frontend)
	cd frontend && npm run lint

clean: ## Clean up containers and volumes
	docker-compose down -v
	docker system prune -f

restart: ## Restart all services
	docker-compose restart

restart-backend: ## Restart backend services
	docker-compose restart backend celery_worker celery_beat

restart-frontend: ## Restart frontend service
	docker-compose restart frontend

status: ## Show service status
	docker-compose ps

health: ## Check service health
	curl -f http://localhost:8000/api/health/ || echo "Backend not healthy"
	curl -f http://localhost:5173 || echo "Frontend not healthy"

setup: ## Initial setup (migrate + seed)
	$(MAKE) migrate
	$(MAKE) seed

dev: ## Start development environment
	$(MAKE) up
	$(MAKE) setup
	@echo "Development environment ready!"
	@echo "Frontend: http://localhost:5173"
	@echo "Backend: http://localhost:8000"
	@echo "API Docs: http://localhost:8000/api/docs/" 