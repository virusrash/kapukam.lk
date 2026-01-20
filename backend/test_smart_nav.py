import requests
from app import models, database
from sqlalchemy.orm import Session

BASE_URL = "http://127.0.0.1:8000/api"

def test_smart_navigation():
    # 1. Register New User
    unique_email = f"smart_nav_{models.datetime.utcnow().timestamp()}@example.com"
    print(f"Registering user: {unique_email}")
    
    reg_data = {
        "email": unique_email,
        "password": "password123",
        "full_name": "Smart Nav Tester",
        "phone": "1234567890",
        "gender": "Male",
        "dob": "1990-01-01",
        "district": "Colombo",
        "religion": "Other",
        "caste": "Other",
        "city": "Colombo", 
        "education": "Degree",
        "profession": "Engineer",
        "height": "5'5",
        "about": "Testing"
    }
    
    res = requests.post(f"{BASE_URL}/auth/register", json=reg_data)
    if res.status_code != 200:
        print(f"Registration Failed: {res.text}")
        return
        
    data = res.json()
    token = data["access_token"]
    user_id = data["user_id"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # 2. Check Profile Logic (Initial State)
    print("Checking Initial State (Should be 'none')...")
    res = requests.get(f"{BASE_URL}/profiles/me", headers=headers)
    profile = res.json()
    
    plan_type = profile["user"].get("plan_type")
    print(f"Current Plan: {plan_type}")
    
    if plan_type == "none":
        print("SUCCESS: Default plan is 'none'. UI would redirect to Pricing.")
    else:
        print(f"FAILURE: Expected 'none', got '{plan_type}'")
        return

    # 3. Simulate "Select Free Plan" (Upgrade)
    print("Upgrading to Free...")
    res = requests.post(f"{BASE_URL}/subscription/upgrade", json={"plan_type": "free"}, headers=headers)
    if res.status_code != 200:
        print(f"Upgrade Failed: {res.text}")
        return
    print("Upgrade Success.")
    
    # 4. Check Profile Logic (After Upgrade)
    print("Checking Final State (Should be 'free')...")
    res = requests.get(f"{BASE_URL}/profiles/me", headers=headers)
    profile = res.json()
    
    plan_type = profile["user"].get("plan_type")
    print(f"Current Plan: {plan_type}")
    
    if plan_type != "none":
        print(f"SUCCESS: Plan is '{plan_type}'. UI would redirect to Browse.")
    else:
        print("FAILURE: Plan is still 'none'.")

if __name__ == "__main__":
    test_smart_navigation()
