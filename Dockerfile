# Stage 1: Build Production React PWA Frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /build/apps/web
COPY apps/web/package*.json ./
RUN npm ci --no-audit --no-fund
COPY apps/web/ ./
RUN npm run build

# Stage 2: Hardened Production Python + Unified SPA Server
FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    ENVIRONMENT=production \
    DEBUG=False \
    SERVE_FRONTEND=True \
    PYTHONPATH=/app/services/api

WORKDIR /app

# Install minimal runtime dependencies
RUN apt-get update && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python API dependencies
COPY services/api/requirements.txt /app/services/api/requirements.txt
RUN pip install --no-cache-dir -r /app/services/api/requirements.txt

# Copy backend source & compiled frontend bundle ONLY (no .env, .db, tests, or dev tools)
COPY services/api/app /app/services/api/app
COPY --from=frontend-builder /build/apps/web/dist /app/apps/web/dist

# Run as non-root user for container security
RUN useradd --create-home --shell /bin/bash safar \
    && mkdir -p /app/data \
    && chown -R safar:safar /app
USER safar

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD curl -fsS http://localhost:8000/api/v1/admin/health || exit 1

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --proxy-headers --forwarded-allow-ips='*'"]
