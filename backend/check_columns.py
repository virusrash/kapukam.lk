from app.database import engine
from sqlalchemy import inspect
import sys

inspector = inspect(engine)
columns = [c['name'] for c in inspector.get_columns('users')]
print(f"Users columns: {columns}")

if 'plan_type' not in columns:
    print("MISSING COLUMN: plan_type")
else:
    print("FOUND COLUMN: plan_type")
