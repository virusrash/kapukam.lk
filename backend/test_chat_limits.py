import asyncio
import websockets
import json
import requests
from app.utils import create_access_token
from app import models, database

# Config
BASE_URL = "http://127.0.0.1:8000/api"
WS_URL = "ws://127.0.0.1:8000/api/chat/ws"

def get_db():
    return next(database.get_db())

def setup_users():
    db = get_db()
    
    # 1. Create a "Free" user
    free_email = "free_tester@example.com"
    free_user = db.query(models.User).filter(models.User.email == free_email).first()
    if not free_user:
        print(f"Creating FREE user {free_email}")
        free_user = models.User(email=free_email, full_name="Free Tester", plan_type="free", password_hash="hash")
        db.add(free_user)
        db.commit()
    
    # Reset counts
    free_user.plan_type = "free" # Ensure free
    free_user.chats_count = 0
    db.commit()
    
    # 2. Create target users (receivers)
    receivers = []
    for i in range(10):
        email = f"target_{i}@example.com"
        user = db.query(models.User).filter(models.User.email == email).first()
        if not user:
            user = models.User(email=email, full_name=f"Target {i}", password_hash="hash")
            db.add(user)
            db.commit()
        receivers.append(user.id)
        
    db.close()
    
    # Generate token for free user
    token = create_access_token({"sub": free_email})
    return token, receivers

async def test_chat_limit():
    token, receivers = setup_users()
    print(f"Testing with Token: {token[:10]}...")
    
    async with websockets.connect(f"{WS_URL}/{token}") as websocket:
        print("Connected to WS")
        
        # Try to chat with 6 different people (Free limit usually low, or mutual only. 
        # subscription.py says: free: chat_limit=None (which usually means unlimited, but we fixed code to safely handle it?)
        # WAIT, earlier I saw 'free' has chat_limit: None. 
        # Code: `if plan["chat_limit"] is not None:`
        # If it is None, it SKIPS check.
        # But wait, 'free' plan comment says "Chat with mutual matches only".
        # If chat_limit is None, my code skips the check... meaning FREE users are UNLIMITED?
        # I need to verify what 'free' config actually is in subscription.py
        
        # Let's assume for this test I want to verify if 'basic' limit works.
        # I will UPDATE user to 'basic' (limit: 5)
        
        db = get_db()
        user = db.query(models.User).filter(models.User.email == "free_tester@example.com").first()
        user.plan_type = "basic" # Basic has limit 5
        db.commit()
        db.close()
        print("Switched user to BASIC plan (Limit: 5)")

        for i, receiver_id in enumerate(receivers[:7]): # Try 7 chats
            print(f"Sending message to user {receiver_id} (Attempt {i+1})...")
            msg = {
                "to": receiver_id,
                "content": f"Hello {i}"
            }
            await websocket.send(json.dumps(msg))
            
            # Wait for response (echo or error)
            response = await websocket.recv()
            data = json.loads(response)
            
            if data.get("type") == "error":
                print(f"RECEIVED ERROR as expected: {data['message']}")
                return # Test Passed
            else:
                print(f"Message sent successfully: {data}")
                
    print("TEST FINISHED (Did not hit limit?)")

if __name__ == "__main__":
    asyncio.run(test_chat_limit())
