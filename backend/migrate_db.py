import sqlite3

def migrate():
    conn = sqlite3.connect('matrimony.db')
    cursor = conn.cursor()
    
    # Check current columns
    cursor.execute("PRAGMA table_info(interests)")
    cols = [row[1] for row in cursor.fetchall()]
    print(f"Current columns in interests: {cols}")
    
    if 'from_user_id' in cols and 'sender_id' not in cols:
        print("Migrating from_user_id -> sender_id and to_user_id -> receiver_id")
        try:
            cursor.execute("ALTER TABLE interests RENAME COLUMN from_user_id TO sender_id")
            cursor.execute("ALTER TABLE interests RENAME COLUMN to_user_id TO receiver_id")
            conn.commit()
            print("Successfully renamed columns!")
        except Exception as e:
            print(f"Failed to use RENAME COLUMN: {e}")
            print("Trying recreate approach...")
            # Recreate table approach (Safer for old SQLite)
            cursor.execute("ALTER TABLE interests RENAME TO interests_old")
            cursor.execute("""
                CREATE TABLE interests (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    sender_id INTEGER REFERENCES users(id),
                    receiver_id INTEGER REFERENCES users(id),
                    status TEXT DEFAULT 'pending',
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            """)
            cursor.execute("""
                INSERT INTO interests (id, sender_id, receiver_id, status, created_at)
                SELECT id, from_user_id, to_user_id, status, created_at FROM interests_old
            """)
            cursor.execute("DROP TABLE interests_old")
            conn.commit()
            print("Successfully recreated table!")
    else:
        print("No migration needed for interests.")
        

    # Check users table for subscription fields
    cursor.execute("PRAGMA table_info(users)")
    user_cols = [row[1] for row in cursor.fetchall()]
    print(f"Current columns in users: {user_cols}")

    columns_to_add = [
        ("plan_type", "TEXT DEFAULT 'free'"),
        ("plan_expiry", "DATETIME"),
        ("views_count", "INTEGER DEFAULT 0"),
        ("chats_count", "INTEGER DEFAULT 0"),
        ("views_reset_date", "DATETIME")
    ]

    for col_name, col_def in columns_to_add:
        if col_name not in user_cols:
            print(f"Adding column {col_name}...")
            try:
                cursor.execute(f"ALTER TABLE users ADD COLUMN {col_name} {col_def}")
                conn.commit()
                print(f"Successfully added {col_name}!")
                
                if col_name == 'views_reset_date':
                     cursor.execute("UPDATE users SET views_reset_date = '2025-01-01 00:00:00' WHERE views_reset_date IS NULL")
                     conn.commit()
            except Exception as e:
                print(f"Failed to add column {col_name}: {e}")
        else:
            print(f"Column {col_name} already exists.")


    conn.close()

if __name__ == "__main__":
    migrate()
