from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os
from database import engine, Base, SessionLocal
from routes import appointments, auth
from models import Admin
from routes.auth import init_admin_user

# Create database tables (lazy initialization for Vercel)
def init_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        init_admin_user(db)
    finally:
        db.close()

# Initialize database on import (only if not in Vercel serverless)
if not os.environ.get("VERCEL"):
    init_db()

# Initialize FastAPI app
app = FastAPI(
    title="Flowbox.ai API",
    description="AI Solutions Website API",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(appointments.router)
app.include_router(auth.router)

# Serve static files (CSS, JS, assets)
static_dir = os.path.join(os.path.dirname(__file__), "..", "frontend")
if os.path.exists(static_dir):
    # Mount static files directory
    app.mount("/static", StaticFiles(directory=static_dir), name="static")
    
    # Serve HTML pages (must be after API routes to avoid conflicts)
    @app.get("/", response_class=FileResponse)
    def read_root():
        return FileResponse(os.path.join(static_dir, "index.html"))
    
    @app.get("/appointment", response_class=FileResponse)
    def appointment_page():
        return FileResponse(os.path.join(static_dir, "appointment.html"))
    
    @app.get("/admin-login", response_class=FileResponse)
    def admin_login_page():
        return FileResponse(os.path.join(static_dir, "admin-login.html"))
    
    @app.get("/admin-panel", response_class=FileResponse)
    def admin_panel_page():
        return FileResponse(os.path.join(static_dir, "admin-panel.html"))
else:
    # Fallback routes if frontend directory doesn't exist
    @app.get("/")
    def read_root():
        return {"message": "Frontend files not found. Please check the frontend directory."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

