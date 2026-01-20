from sqlalchemy import inspect
from app.database import engine

def check_structure():
    print("🔍 Inspecting 'messages' table schema...")
    inspector = inspect(engine)
    columns = inspector.get_columns('messages')
    
    found_sender = False
    found_receiver = False
    
    for col in columns:
        print(f"   - {col['name']} ({col['type']})")
        if col['name'] == 'deleted_by_sender':
            found_sender = True
        if col['name'] == 'deleted_by_receiver':
            found_receiver = True
            
    if found_sender and found_receiver:
        print("✅ Deletion columns found!")
    else:
        print("❌ Deletion columns MISSING.")

if __name__ == "__main__":
    check_structure()
