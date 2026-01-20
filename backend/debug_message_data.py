import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def debug_data():
    print("🔍 Fetching message data for debugging...")
    
    # Login as User A
    res = requests.post(f"{BASE_URL}/auth/login", json={"email": "userA@test.com", "password": "pass123"})
    if res.status_code != 200:
        print("❌ Login failed")
        return
        
    data = res.json()
    token = data["access_token"]
    user_id = data["user_id"]
    headers = {"Authorization": f"Bearer {token}"}

    # Fetch history with user 2 (assuming user 2 exists)
    res = requests.get(f"{BASE_URL}/chat/history/2", headers=headers)
    if res.status_code == 200:
        messages = res.json()
        if messages:
            print("\n✅ SAMPLE MESSAGE OBJECT:")
            print(json.dumps(messages[0], indent=4))
        else:
            print("\n⚠️ No messages found for user 2.")
    else:
        print(f"❌ Failed to fetch history: {res.status_code}")

if __name__ == "__main__":
    debug_data()
