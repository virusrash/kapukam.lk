import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal
from app.models import User, Profile

def create_admin_profile():
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == "superadmin@gmail.com").first()
        if not user:
            print("❌ Super admin user not found! Please run create_admin.py first.")
            return

        existing_profile = db.query(Profile).filter(Profile.user_id == user.id).first()
        if existing_profile:
            print("✅ Admin profile already exists.")
            return

        profile = Profile(
            user_id=user.id,
            gender="Male",
            dob="1990-01-01",
            district="Colombo",
            religion="Buddhist",
            about="Super Administrator Profile",
            show_photos=False,
            show_district=False
        )
        db.add(profile)
        db.commit()
        print("🎉 Admin profile created successfully!")
        
    except Exception as e:
        print(f"❌ Error creating profile: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    create_admin_profile()
