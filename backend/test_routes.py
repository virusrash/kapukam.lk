import requests
import sys

BASE_URL = "http://127.0.0.1:8000/api"

def test_login():
    print("Testing Login Endpoint...")
    try:
        # 1. Test Login (Existing Admin)
        payload = {
            "email": "superadmin@gmail.com",
            "password": "d1tausel"
        }
        response = requests.post(f"{BASE_URL}/auth/login", json=payload)
        
        print(f"Login Status: {response.status_code}")
        if response.status_code == 200:
            print("Login Success!")
            token = response.json()["access_token"]
            return token
        elif response.status_code == 404:
            print("Login Endpoint NOT FOUND (404) - Routing Issue Persists")
        else:
            print(f"Login Failed: {response.text}")
            
    except Exception as e:
        print(f"Error connecting: {e}")
    return None

def test_profile(token):
    print("\nTesting Profile Endpoint...")
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/profiles/me", headers=headers)
    
    print(f"Profile Status: {response.status_code}")
    if response.status_code == 200:
        print("Profile Found!")
    elif response.status_code == 404:
        print("Profile Endpoint 404 (Or Profile Missing)")
        # Check if it is the Route or the Data
        print(f"Response: {response.text}")

if __name__ == "__main__":
    token = test_login()
    if token:
        test_profile(token)
