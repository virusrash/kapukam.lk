import sys
import os
from sqlalchemy import text
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import engine

def migrate():
    print("🔄 Starting Unread Count DB Migration...")
    with engine.connect() as connection:
        try:
            print("   Adding is_read column...")
            try:
                connection.execute(text("ALTER TABLE messages ADD COLUMN is_read BOOLEAN DEFAULT 0"))
            except Exception as e:
                if "duplicate column" in str(e).lower():
                    print("   - Column already exists.")
                else:
                    print(f"   - Note: {e}")
            
            print("✅ Migration checks completed.")
            
        except Exception as e:
            print(f"❌ Migration failed: {e}")

if __name__ == "__main__":
    migrate()
