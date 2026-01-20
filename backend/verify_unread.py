import requests
import time

BASE_URL = "http://127.0.0.1:8000/api"

def verify_unread():
    print("🔔 Verifying Unread Notification Logic...")
    
    # Setup: User A and User B
    # Assuming standard test passwords
    print("   Logging in users...")
    res_a = requests.post(f"{BASE_URL}/auth/login", json={"email": "userA@test.com", "password": "pass123"})
    res_b = requests.post(f"{BASE_URL}/auth/login", json={"email": "userB@test.com", "password": "pass123"})
    
    if res_a.status_code != 200 or res_b.status_code != 200:
        print("❌ Login failed. Ensure test users exist.")
        return
        
    token_a = res_a.json()["access_token"]
    id_a = res_a.json()["user_id"]
    token_b = res_b.json()["access_token"]
    id_b = res_b.json()["user_id"]
    
    headers_a = {"Authorization": f"Bearer {token_a}"}
    headers_b = {"Authorization": f"Bearer {token_b}"}

    # 1. Get initial unread count for B
    initial_b = requests.get(f"{BASE_URL}/chat/unread-total", headers=headers_b).json()["total"]
    print(f"   Initial unread for B: {initial_b}")

    # 2. A sends 2 messages to B
    print("   User A sending 2 messages to B...")
    requests.post(f"{BASE_URL}/chat/send", json={"receiver_id": id_b, "content": "Msg 1"}, headers=headers_a)
    requests.post(f"{BASE_URL}/chat/send", json={"receiver_id": id_b, "content": "Msg 2"}, headers=headers_a)

    # 3. Check B's total unread
    after_send_b = requests.get(f"{BASE_URL}/chat/unread-total", headers=headers_b).json()["total"]
    print(f"   Unread for B after msgs: {after_send_b}")
    
    if after_send_b != initial_b + 2:
        print(f"❌ Unread count mismatch! Expected {initial_b + 2}, got {after_send_b}")
    else:
        print("✅ Total unread count incremented correctly.")

    # 4. Check B's conversations list
    convs_b = requests.get(f"{BASE_URL}/chat/conversations", headers=headers_b).json()
    conv_a = next((c for c in convs_b if c["id"] == id_a), None)
    
    if conv_a and conv_a["unread_count"] >= 2:
        print(f"✅ Partner conversation unread count is correct: {conv_a['unread_count']}")
    else:
        print(f"❌ Partner unread count incorrect. Found: {conv_a['unread_count'] if conv_a else 'None'}")

    # 5. B views history (Mark as read)
    print("   User B viewing chat history with A...")
    requests.get(f"{BASE_URL}/chat/history/{id_a}", headers=headers_b)
    
    # 6. Final check
    final_b = requests.get(f"{BASE_URL}/chat/unread-total", headers=headers_b).json()["total"]
    print(f"   Final unread for B: {final_b}")
    
    if final_b == initial_b:
        print("✅ SUCCESS! Unread messages marked as read after viewing.")
    else:
        print(f"❌ Mark as read failed. Count still {final_b}")

if __name__ == "__main__":
    verify_unread()
