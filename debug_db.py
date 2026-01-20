import sqlite3
import os

# Assuming SQLite for matrimony-app. If not, I'll adjust.
# Let's check where the DB is.
db_path = "c:/xampp/htdocs/matrimony-app/backend/matrimony.db"
if not os.path.exists(db_path):
    # Try searching for a .db file
    for root, dirs, files in os.walk("c:/xampp/htdocs/matrimony-app/backend"):
        for f in files:
            if f.endswith(".db"):
                db_path = os.path.join(root, f)
                break
        if db_path != "c:/xampp/htdocs/matrimony-app/backend/matrimony.db": break

if os.path.exists(db_path):
    print(f"Found DB at {db_path}")
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("SELECT id, email, role, is_active FROM users")
    users = cursor.fetchall()
    print("USERS IN DB:")
    for u in users:
        print(u)
    conn.close()
else:
    print("No DB found")
