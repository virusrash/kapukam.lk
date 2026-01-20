
import sqlite3
import os
import sys

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.utils import get_password_hash
from datetime import datetime

def create_admin_direct():
    db_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'matrimony.db')
    print(f"Connecting to database: {db_path}")
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        # Check if user exists
        cursor.execute("SELECT id FROM users WHERE email=?", ("superadmin@gmail.com",))
        existing = cursor.fetchone()
        
        if existing:
            print("✅ Super admin already exists!")
            return

        # Insert super admin
        password_hash = get_password_hash("d1tausel")
        now = datetime.utcnow()
        
        cursor.execute("""
            INSERT INTO users (
                full_name, email, phone, password_hash, role, is_active, is_verified, 
                created_at, plan_type, views_count, chats_count, views_reset_date
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            "Super Administrator", "superadmin@gmail.com", "0000000000", password_hash, 
            "super_admin", 1, 1, now, "free", 0, 0, now
        ))
        
        conn.commit()
        print("🎉 Super Admin created successfully (Direct Mode)!")
        
    except Exception as e:
        print(f"❌ Error: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    create_admin_direct()
