"""
Startup script for Flowbox.ai
Run this to start the backend server
"""
import uvicorn
import os
import sys

# Add backend directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

if __name__ == "__main__":
    # Initialize admin user
    from backend.database import SessionLocal, Base, engine
    from backend.models import Admin
    from backend.routes.auth import init_admin_user
    
    # Create tables
    Base.metadata.create_all(bind=engine)
    
    # Initialize admin user
    db = SessionLocal()
    try:
        init_admin_user(db)
        print("✓ Database initialized")
        print("✓ Admin user ready")
    finally:
        db.close()
    
    print("\n🚀 Starting Flowbox.ai server...")
    print("📍 Server running at: http://localhost:8000")
    print("📱 Frontend: http://localhost:8000/")
    print("📋 API docs: http://localhost:8000/docs\n")
    
    uvicorn.run(
        "backend.app:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )

