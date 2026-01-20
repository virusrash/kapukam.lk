from app.database import SessionLocal
from sqlalchemy import text
import sys

try:
    db = SessionLocal()
    print("Session created.")
    # Try a simple query
    result = db.execute(text("SELECT 1"))
    print(f"Query Result: {result.scalar()}")
    db.close()
    print("Database connection successful.")
except Exception as e:
    print("Database connection FAILED.")
    print(e)
