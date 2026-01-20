"""
Script to create the new system_logs table.
"""
import sys
sys.path.insert(0, '.')

from app.database import engine, Base
from app import models

# Create all tables that don't exist
Base.metadata.create_all(bind=engine)

print("✅ System Logs table created successfully!")
print("Tables:", Base.metadata.tables.keys())
