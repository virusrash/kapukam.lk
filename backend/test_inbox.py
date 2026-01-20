import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def test_inbox():
    print("📥 Testing Conversations Inbox...")
    
    # Login as Test User
    res = requests.post(f"{BASE_URL}/auth/login", json={"email": "testuser@gmail.com", "password": "password123"})
    if res.status_code != 200:
        print(f"❌ Login failed: {res.text}")
        return
    
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # Get Conversations
    conv_res = requests.get(f"{BASE_URL}/chat/conversations", headers=headers)
    
    if conv_res.status_code == 200:
        conversations = conv_res.json()
        print(f"✅ Received {len(conversations)} conversations.")
        for conv in conversations:
            print(f"   - {conv['name']}: \"{conv['last_message']}\" ({conv['timestamp']})")
    else:
        print(f"❌ Failed to fetch conversations: {conv_res.status_code} {conv_res.text}")

if __name__ == "__main__":
    test_inbox()
