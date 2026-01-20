from app.database import engine
from sqlalchemy import inspect
import sys

try:
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    print(f"Tables: {tables}")
    
    if 'users' in tables:
        columns = [c['name'] for c in inspector.get_columns('users')]
        print(f"Users columns: {columns}")
    else:
        print("Users table NOT FOUND")

except Exception as e:
    print(f"Inspection FAILED: {e}")
