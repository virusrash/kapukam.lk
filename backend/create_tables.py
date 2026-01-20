"""
Script to create missing tables in the database.
Run this once to add the reports table.
"""
import sys
sys.path.insert(0, '.')

from app.database import engine, Base
from app import models

# Create all tables that don't exist
Base.metadata.create_all(bind=engine)

print("✅ All database tables created/verified successfully!")
print("Tables:", Base.metadata.tables.keys())
