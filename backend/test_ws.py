import asyncio
import websockets
import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"
WS_URL = "ws://127.0.0.1:8000/api/chat/ws"

async def test_ws():
    print("🔌 Testing WebSocket...")
    
    # 1. Login to get token
    try:
        res = requests.post(f"{BASE_URL}/auth/login", json={"email": "testuser@gmail.com", "password": "password123"})
        if res.status_code != 200:
            print(f"❌ Login failed: {res.text}")
            return
        token = res.json()["access_token"]
    except Exception as e:
        print(f"❌ Login Error: {e}")
        return

    # 2. Connect WS
    uri = f"{WS_URL}/{token}"
    print(f"   Connecting to {uri}...")
    
    try:
        async with websockets.connect(uri) as websocket:
            print("   ✅ Connected!")
            
            # Send a ping/message
            msg = {"to": 1, "content": "Ping"} # Assuming ID 1 exists
            await websocket.send(json.dumps(msg))
            print("   ✅ Sent message")
            
            # Wait for response
            response = await websocket.recv()
            print(f"   ✅ Received: {response}")
            
    except websockets.exceptions.ConnectionClosedError as e:
        print(f"❌ Connection Closed: {e.code} {e.reason}")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    asyncio.run(test_ws())
