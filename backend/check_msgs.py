import sqlite3


def check_messages():
    try:
        conn = sqlite3.connect('c:/xampp/htdocs/matrimony-app/backend/matrimony.db')
        
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM messages ORDER BY id DESC LIMIT 5")
        rows = cursor.fetchall()
        
        print(f"{'ID':<5} {'Sender':<10} {'Receiver':<10} {'Content':<30} {'Timestamp'}")
        print("-" * 80)
        
        for row in rows:
            # Row structure: id, sender_id, receiver_id, content, timestamp
            print(f"{row[0]:<5} {row[1]:<10} {row[2]:<10} {row[3]:<30} {row[4]}")
            
        if not rows:
            print("No messages found.")
            
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_messages()
