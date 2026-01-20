import requests
import sys

try:
    response = requests.post(
        "http://127.0.0.1:8000/api/auth/login",
        json={"email": "admin@example.com", "password": "admin"}
    )
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
