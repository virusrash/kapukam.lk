import sys
import os
from sqlalchemy import text
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import engine

def migrate():
    print("🔄 Starting Chat DB Migration...")
    with engine.connect() as connection:
        try:
            # Check if columns exist (simple try/catch approach for sqlite or just attempt add)
            # SQLite doesn't support IF NOT EXISTS in ADD COLUMN well in all versions, 
            # so we'll just try and catch the error if they exist.
            
            print("   Adding deleted_by_sender column...")
            try:
                connection.execute(text("ALTER TABLE messages ADD COLUMN deleted_by_sender BOOLEAN DEFAULT 0"))
            except Exception as e:
                if "duplicate column" in str(e).lower():
                    print("   - Column already exists.")
                else:
                    print(f"   - Note: {e}")

            print("   Adding deleted_by_receiver column...")
            try:
                connection.execute(text("ALTER TABLE messages ADD COLUMN deleted_by_receiver BOOLEAN DEFAULT 0"))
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
