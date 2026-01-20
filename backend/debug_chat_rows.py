import sys
import os
from sqlalchemy import text
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import engine

def dump_rows():
    print("📋 Dumping 'messages' table rows...")
    with engine.connect() as connection:
        try:
            result = connection.execute(text("SELECT id, sender_id, receiver_id, deleted_by_sender, deleted_by_receiver, content FROM messages"))
            rows = result.fetchall()
            if not rows:
                print("   (No rows found)")
            for row in rows:
                print(f"   Row: {row}")
        except Exception as e:
            print(f"❌ Error: {e}")

if __name__ == "__main__":
    dump_rows()
