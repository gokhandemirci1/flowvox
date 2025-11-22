"""
Vercel Serverless Function for FastAPI
This file serves as the entry point for Vercel's serverless functions
"""
import sys
import os

# Add backend to path
backend_path = os.path.join(os.path.dirname(__file__), '..', 'backend')
sys.path.insert(0, backend_path)

# Set Vercel environment variable
os.environ["VERCEL"] = "1"

# Import after path setup
from backend.database import engine, Base, SessionLocal
from backend.routes.auth import init_admin_user

# Initialize database for Vercel (only once)
try:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        init_admin_user(db)
    finally:
        db.close()
except Exception as e:
    print(f"Database initialization error (may be expected on cold start): {e}")

# Import app after database initialization
from backend.app import app

# Use Mangum adapter for Vercel serverless functions
try:
    from mangum import Mangum
    handler = Mangum(app, lifespan="off")
except ImportError:
    # Fallback if mangum is not available
    handler = app
