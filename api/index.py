import sys
from pathlib import Path

# Add services/api to Python import path for Vercel Serverless Runtime
API_DIR = Path(__file__).resolve().parent.parent / "services" / "api"
if str(API_DIR) not in sys.path:
    sys.path.insert(0, str(API_DIR))

from app.db.seed import seed_database
from app.main import app  # noqa: E402, F401

# Ensure tables & initial curated Indian destinations/vehicles exist on cold start
try:
    seed_database()
except Exception:
    pass
