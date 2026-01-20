import requests
import json
import sys

BASE_URL = "http://127.0.0.1:8000/api"

def register_user(name, email, password):
    payload = {
        "full_name": name,
        "email": email,
        "password": password,
        "phone": "0000000000",
        # ... other required fields with dummies
        "gender": "Male", "dob": "2000-01-01", "district": "Colombo", "religion": "Other", "city": "Test", "education": "Test", "profession": "Test"
    }
    # Try login first
    login_res = requests.post(f"{BASE_URL}/auth/login", json={"email": email, "password": password})
    if login_res.status_code == 200:
        return login_res.json()["access_token"], login_res.json()["user_id"]
    
    # Register
    requests.post(f"{BASE_URL}/auth/register", json=payload)
    login_res = requests.post(f"{BASE_URL}/auth/login", json={"email": email, "password": password})
    return login_res.json()["access_token"], login_res.json().get("user_id")

def test_chat():
    print("🧪 Testing Chat Clearing Logic...")
    
    # 1. Setup Users
    token_a, id_a = register_user("User A", "userA@test.com", "pass123")
    token_b, id_b = register_user("User B", "userB@test.com", "pass123")
    
    print(f"   User A (ID: {id_a}) vs User B (ID: {id_b})")

    # 2. Send Message A -> B
    headers_a = {"Authorization": f"Bearer {token_a}"}
    headers_b = {"Authorization": f"Bearer {token_b}"}
    
    print("   Sending message A -> B...")
    requests.post(f"{BASE_URL}/chat/send", json={"receiver_id": id_b, "content": "Hello B!"}, headers=headers_a)
    
    # 3. Check History
    res_a = requests.get(f"{BASE_URL}/chat/history/{id_b}", headers=headers_a).json()
    res_b = requests.get(f"{BASE_URL}/chat/history/{id_a}", headers=headers_b).json()
    
    print(f"   History A view: {len(res_a)} msgs")
    print(f"   History B view: {len(res_b)} msgs")
    
    if len(res_a) == 0 or len(res_b) == 0:
        print("❌ Message sending failed!")
        return

    # 4. User A Clears Chat
    print("   User A clearing chat...")
    requests.delete(f"{BASE_URL}/chat/history/{id_b}", headers=headers_a)
    
    # 5. Verify Asymmetry
    res_a_after = requests.get(f"{BASE_URL}/chat/history/{id_b}", headers=headers_a).json()
    res_b_after = requests.get(f"{BASE_URL}/chat/history/{id_a}", headers=headers_b).json()
    
    print(f"   History A view (after clear): {len(res_a_after)} msgs")
    print(f"   History B view (after clear): {len(res_b_after)} msgs")
    
    if len(res_a_after) == 0 and len(res_b_after) > 0:
        print("✅ SUCCESS! Chat cleared for A but visible for B.")
    else:
        print("❌ FAILED! Logic incorrect.")

if __name__ == "__main__":
    test_chat()
