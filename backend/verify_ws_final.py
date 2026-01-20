import asyncio
import websockets
import requests
import json
import os

BASE_URL = "http://127.0.0.1:8000/api"
WS_URL = "ws://127.0.0.1:8000/api/chat/ws"

async def verify():
    print("💎 Final WebSocket Verification...")
    
    # 1. Login/Register a user
    email = "tester_ws@example.com"
    password = "password123"
    
    login_payload = {"email": email, "password": password}
    res = requests.post(f"{BASE_URL}/auth/login", json=login_payload)
    
    if res.status_code != 200:
        print("   Registering test user...")
        reg_payload = {
            "full_name": "WS Tester", "email": email, "password": password, "phone": "000",
            "gender": "Male", "dob": "2000-01-01", "district": "Test", "religion": "Test"
        }
        requests.post(f"{BASE_URL}/auth/register", json=reg_payload)
        res = requests.post(f"{BASE_URL}/auth/login", json=login_payload)
    
    if res.status_code != 200:
        print(f"❌ Failed to get token: {res.text}")
        return
        
    data = res.json()
    token = data["access_token"]
    user_id = data["user_id"]
    print(f"   Logged in as User ID: {user_id}")

    # 2. Test WS
    uri = f"{WS_URL}/{token}"
    print(f"   Connecting to {uri}...")
    
    try:
        # Note: Added handshake_timeout to avoid 1006 in some envs
        async with websockets.connect(uri) as websocket:
            print("   ✅ WebSocket Handshake Successful!")
            
            # Send a self-message or just stay open for 1s
            ping = {"to": user_id, "content": "Self Ping"}
            await websocket.send(json.dumps(ping))
            
            # Wait for echo (manager.send_personal_message(..., user.id) sends it back to sender)
            response = await websocket.recv()
            print(f"   ✅ Received Echo: {response[:100]}...")
            
    except Exception as e:
        print(f"❌ WebSocket Error: {e}")

if __name__ == "__main__":
    asyncio.run(verify())
