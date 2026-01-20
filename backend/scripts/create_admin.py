import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal
from app.models import User
from app.utils import get_password_hash

def create_super_admin():
    """Create super admin user with credentials: superadmin@gmail.com / d1tausel"""
    from app.database import engine
    print(f"Using database: {engine.url}")
    db = SessionLocal()

    
    try:
        # Check if super admin already exists
        existing = db.query(User).filter(User.email == "superadmin@gmail.com").first()
        if existing:
            print("✅ Super admin already exists!")
            print(f"   Email: {existing.email}")
            print(f"   Role: {existing.role}")
            return
        
        # Create super admin user
        super_admin = User(
            full_name="Super Administrator",
            email="superadmin@gmail.com",
            phone="0000000000",
            password_hash=get_password_hash("d1tausel"),
            role="super_admin",
            is_active=True,
            is_verified=True
        )
        
        db.add(super_admin)
        db.commit()
        db.refresh(super_admin)
        
        print("🎉 Super Admin created successfully!")
        print(f"   Email: {super_admin.email}")
        print(f"   Password: d1tausel")
        print(f"   Role: {super_admin.role}")
        print("\n✅ You can now login with these credentials!")
        
    except Exception as e:
        print(f"❌ Error creating super admin: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_super_admin()
