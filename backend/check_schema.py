import sqlite3

def check_schema():
    conn = sqlite3.connect('matrimony.db')
    cursor = conn.cursor()
    
    tables = ['users', 'profiles', 'interests', 'messages', 'reports', 'system_logs']
    for table in tables:
        cursor.execute(f"PRAGMA table_info({table})")
        cols = [row[1] for row in cursor.fetchall()]
        print(f"{table.upper()}: {','.join(cols)}")
    
    conn.close()

if __name__ == "__main__":
    check_schema()
