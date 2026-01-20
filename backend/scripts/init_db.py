
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import engine
from app import models

def init_db():
    print(f"Using database: {engine.url}")
    print("Creating database tables...")
    print(f"Registered tables before: {models.Base.metadata.tables.keys()}")
    try:
        models.Base.metadata.create_all(bind=engine)
        print("Tables created successfully!")
        print(f"Registered tables after: {models.Base.metadata.tables.keys()}")
    except Exception as e:
        print(f"Error creating tables: {e}")

if __name__ == "__main__":
    init_db()
