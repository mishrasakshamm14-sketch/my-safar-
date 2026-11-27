import json
import logging
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Dict, List
from fastapi import FastAPI, Request, WebSocket, WebSocketDisconnect, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from app.core.config import settings
from app.core.rate_limit import rate_limiter, get_client_ip
from app.db.seed import seed_database
from app.api.v1.endpoints import (
    auth,
    vehicles,
    journeys,
    facilities,
    destinations,
    doctor,
    guardian,
    community,
    wallet,
    passport,
    admin,
)

logger = logging.getLogger("safar.api")

# Sensitive file extensions and path segments that must NEVER be served or leaked
BLOCKED_PATH_SEGMENTS = (
    "/.env",
    "/.git",
    "/.htaccess",
    "/.htpasswd",
    "/.vscode",
    "/.gemini",
    "/.venv",
    "/.tools",
    "/dockerfile",
    "/docker-compose",
    "/requirements.txt",
    "/package.json",
    "/package-lock.json",
    "/safar.db",
    "/seed.py",
    "/config.py",
)
BLOCKED_EXTENSIONS = (".env", ".db", ".sqlite", ".sqlite3", ".sql", ".py", ".pyc", ".log", ".bak", ".pem", ".key", ".ini")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    try:
        seed_database()
    except Exception as exc:
        logger.warning("Startup seed check skipped/failed safely: %s", type(exc).__name__)
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Safar (सफ़र) — Commercial-grade intelligent road travel planning, vehicle assistance, emergency safety, adventure discovery and traveller connectivity ecosystem.",
    version=settings.VERSION,
    lifespan=lifespan,
    # Automatically hide interactive API schema in production to reduce attack surface
    openapi_url=None if settings.is_production else f"{settings.API_V1_STR}/openapi.json",
    docs_url=None if settings.is_production else "/docs",
    redoc_url=None if settings.is_production else "/redoc",
)

# Strict CORS policy (explicit origins only, never wildcard '*')
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept", "X-Requested-With"],
)


# 1. Sensitive File Protection + Flood Protection + Security Headers Middleware
@app.middleware("http")
async def security_and_file_shield(request: Request, call_next):
    raw_path = request.url.path.lower()

    # Block path traversal and sensitive file probes cleanly with generic 404
    if (
        ".." in raw_path
        or any(seg in raw_path for seg in BLOCKED_PATH_SEGMENTS)
        or raw_path.endswith(BLOCKED_EXTENSIONS)
        or any(part.startswith(".") for part in raw_path.split("/") if part)
    ):
        return JSONResponse(status_code=status.HTTP_404_NOT_FOUND, content={"detail": "Not Found"})

    # General API flood shield (generous for real users, blocks scrapers/bots)
    if raw_path.startswith(settings.API_V1_STR):
        client_ip = get_client_ip(request)
        try:
            rate_limiter.check(f"api:{client_ip}", max_requests=300, window_seconds=60)
        except Exception as exc:
            if hasattr(exc, "status_code") and exc.status_code == 429:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Rate limit exceeded. Please slow down."},
                )

    response = await call_next(request)

    # Defense-in-depth HTTP security headers
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(self), camera=(self), microphone=(), payment=()"
    response.headers["X-Permitted-Cross-Domain-Policies"] = "none"
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline'; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com data:; "
        "img-src 'self' data: https://images.unsplash.com https://*.googleapis.com https://*.gstatic.com; "
        "frame-src 'self' https://maps.google.com https://www.google.com; "
        "connect-src 'self' ws: wss: http://localhost:8000 http://127.0.0.1:8000; "
        "object-src 'none'; "
        "base-uri 'self'; "
        "frame-ancestors 'none';"
    )

    if settings.is_production:
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload"

    if raw_path.startswith(f"{settings.API_V1_STR}/auth"):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, private"
        response.headers["Pragma"] = "no-cache"

    return response


# Global exception handler — prevents stack trace leakage & crashes
@app.exception_handler(Exception)
async def global_exception_handler(_request: Request, exc: Exception):
    logger.error("Unhandled server exception: %s", type(exc).__name__)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Something went wrong on our side. Please try again shortly."},
    )


# Connect Routers
app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["Authentication"])
app.include_router(vehicles.router, prefix=f"{settings.API_V1_STR}/vehicles", tags=["Vehicles & Garage"])
app.include_router(journeys.router, prefix=f"{settings.API_V1_STR}/journeys", tags=["Safar Plan & Fuel"])
app.include_router(facilities.router, prefix=f"{settings.API_V1_STR}/facilities", tags=["Safar Assist & Highway Intelligence"])
app.include_router(destinations.router, prefix=f"{settings.API_V1_STR}/destinations", tags=["Safar Explore & Road Reports"])
app.include_router(doctor.router, prefix=f"{settings.API_V1_STR}/doctor", tags=["Safar Doctor & Vehicle Assistant"])
app.include_router(guardian.router, prefix=f"{settings.API_V1_STR}/guardian", tags=["Safar Guardian & Emergency Safety"])
app.include_router(community.router, prefix=f"{settings.API_V1_STR}/community", tags=["Safar Tribe & Community Rides"])
app.include_router(wallet.router, prefix=f"{settings.API_V1_STR}/wallet", tags=["Safar Wallet & Expenses"])
app.include_router(passport.router, prefix=f"{settings.API_V1_STR}/passport", tags=["Safar Passport & Road Stories"])
app.include_router(admin.router, prefix=f"{settings.API_V1_STR}/admin", tags=["Administration & Health"])


# Hardened WebSocket Manager for Real-time Ride Chat & Telemetry
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, List[WebSocket]] = {}

    async def connect(self, ride_id: int, websocket: WebSocket):
        await websocket.accept()
        if ride_id not in self.active_connections:
            self.active_connections[ride_id] = []
        self.active_connections[ride_id].append(websocket)

    def disconnect(self, ride_id: int, websocket: WebSocket):
        if ride_id in self.active_connections and websocket in self.active_connections[ride_id]:
            self.active_connections[ride_id].remove(websocket)
            if not self.active_connections[ride_id]:
                del self.active_connections[ride_id]

    async def broadcast_ride_message(self, ride_id: int, message: dict):
        if ride_id in self.active_connections:
            stale: List[WebSocket] = []
            for connection in self.active_connections[ride_id]:
                try:
                    await connection.send_text(json.dumps(message))
                except Exception:
                    stale.append(connection)
            for conn in stale:
                self.disconnect(ride_id, conn)


ws_manager = ConnectionManager()


@app.websocket("/ws/rides/{ride_id}")
async def websocket_ride_chat(websocket: WebSocket, ride_id: int):
    await ws_manager.connect(ride_id, websocket)
    try:
        while True:
            data = await websocket.receive_text()
            if len(data) > 4096:
                await websocket.send_text(json.dumps({"error": "Message too large"}))
                continue
            try:
                msg_obj = json.loads(data)
            except json.JSONDecodeError:
                await websocket.send_text(json.dumps({"error": "Invalid JSON payload"}))
                continue
            if isinstance(msg_obj, dict):
                await ws_manager.broadcast_ride_message(ride_id, msg_obj)
    except (WebSocketDisconnect, Exception):
        ws_manager.disconnect(ride_id, websocket)


# Single-service production frontend serving (Vercel + Docker unified deployment)
APP_STATIC = Path(__file__).resolve().parent / "static"
REPO_ROOT = Path(__file__).resolve().parents[3]
FRONTEND_DIST = next(
    (
        d
        for d in (APP_STATIC, REPO_ROOT / "public", REPO_ROOT / "apps" / "web" / "dist")
        if (d / "index.html").is_file()
    ),
    None,
)
if FRONTEND_DIST is not None and (settings.SERVE_FRONTEND or (APP_STATIC / "index.html").is_file() or (REPO_ROOT / "public" / "index.html").is_file()):
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/", include_in_schema=False)
    def serve_spa_root():
        return FileResponse(str(FRONTEND_DIST / "index.html"))

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa_fallback(full_path: str):
        if full_path.startswith("api/") or full_path.startswith("ws/"):
            return JSONResponse(status_code=404, content={"detail": "Not Found"})
        candidate = (FRONTEND_DIST / full_path).resolve()
        if str(candidate).startswith(str(FRONTEND_DIST.resolve())) and candidate.is_file():
            return FileResponse(str(candidate))
        return FileResponse(str(FRONTEND_DIST / "index.html"))
else:
    @app.get("/")
    def root():
        return {
            "product": "Safar (सफ़र)",
            "tagline": "The journey is yours.",
            "brand_statement": "Some roads take you places. Others change you.",
            "version": settings.VERSION,
            "api_v1": settings.API_V1_STR,
            "emergency_reference": "112 (India Unified Emergency Number)",
        }
