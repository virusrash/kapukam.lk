
import sqlite3

def inspect_db():
    try:
        with open('db_schema.txt', 'w') as f:
            conn = sqlite3.connect('matrimony.db')
            cursor = conn.cursor()
            
            # Get list of tables
            cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
            tables = cursor.fetchall()
            f.write(f"Tables: {tables}\n")
            
            for table in tables:
                table_name = table[0]
                f.write(f"\nSchema for {table_name}:\n")
                cursor.execute(f"PRAGMA table_info({table_name})")
                columns = cursor.fetchall()
                for col in columns:
                    f.write(f"{col}\n")
                    
            conn.close()
    except Exception as e:
        with open('db_schema.txt', 'w') as f:
            f.write(f"Error: {e}")

if __name__ == "__main__":
    inspect_db()
