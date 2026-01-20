import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def test_user_flow():
    print("🚀 Starting User Flow Test...")
    
    # 1. Register User
    print("\n1️⃣  Testing Registration...")
    register_payload = {
        "full_name": "Test User",
        "email": "testuser@gmail.com",
        "phone": "0771234567",
        "password": "password123",
        "gender": "Male",
        "dob": "1995-05-15",
        "district": "Gampaha",
        "religion": "Buddhist",
        "caste": "Govigama",
        "city": "Negombo",
        "education": "BSc",
        "profession": "Engineer",
        "height": "5ft 8in",
        "about": "Simple test user"
    }
    
    try:
        reg_res = requests.post(f"{BASE_URL}/auth/register", json=register_payload)
        if reg_res.status_code == 200:
            print("   ✅ Registration Success!")
            print(f"   Token: {reg_res.json()['access_token'][:20]}...")
        elif reg_res.status_code == 400 and "Email already registered" in reg_res.text:
             print("   ⚠️  User already exists, proceeding to login.")
        else:
            print(f"   ❌ Registration Failed: {reg_res.status_code} {reg_res.text}")
            return

        # 2. Login User
        print("\n2️⃣  Testing Login...")
        login_payload = {
            "email": "testuser@gmail.com",
            "password": "password123"
        }
        
        login_res = requests.post(f"{BASE_URL}/auth/login", json=login_payload)
        
        if login_res.status_code == 200:
            token = login_res.json()["access_token"]
            role = login_res.json()["role"]
            print(f"   ✅ Login Success! Role: {role}")
            
            # 3. Get Profile
            print("\n3️⃣  Testing Profile Fetch...")
            headers = {"Authorization": f"Bearer {token}"}
            profile_res = requests.get(f"{BASE_URL}/profiles/me", headers=headers)
            
            if profile_res.status_code == 200:
                print("   ✅ Profile Found!")
                print(f"   Name: {profile_res.json()['user']['full_name']}")
            else:
                print(f"   ❌ Profile Fetch Failed: {profile_res.status_code} {profile_res.text}")
                
        else:
             print(f"   ❌ Login Failed: {login_res.status_code} {login_res.text}")

    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    test_user_flow()
