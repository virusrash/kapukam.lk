import asyncio
import websockets
import json
from app.utils import create_access_token
from app import models, database
from sqlalchemy.orm import Session

# Config
WS_URL = "ws://127.0.0.1:8000/api/chat/ws"

def get_db():
    return next(database.get_db())

def setup_test_users(db: Session):
    # 1. Create Free User
    free_email = "free_chat_tester@example.com"
    free_user = db.query(models.User).filter(models.User.email == free_email).first()
    if not free_user:
        free_user = models.User(email=free_email, full_name="Free Tester", plan_type="free", password_hash="hash")
        db.add(free_user)
        db.commit()
    free_user.plan_type = "free" # Ensure free
    
    # 2. Create Target User
    target_email = "target_chat_tester@example.com"
    target_user = db.query(models.User).filter(models.User.email == target_email).first()
    if not target_user:
        target_user = models.User(email=target_email, full_name="Target Tester", password_hash="hash")
        db.add(target_user)
        db.commit()
        
    db.commit()
    db.refresh(free_user)
    db.refresh(target_user)
    
    # Ensure NO match initially
    db.query(models.Interest).filter(
        models.Interest.sender_id == free_user.id,
        models.Interest.receiver_id == target_user.id
    ).delete()
    db.query(models.Interest).filter(
        models.Interest.sender_id == target_user.id,
        models.Interest.receiver_id == free_user.id
    ).delete()
    
    # Ensure NO previous chat
    db.query(models.Message).filter(
        models.Message.sender_id == free_user.id, 
        models.Message.receiver_id == target_user.id
    ).delete()
    
    db.commit()
    
    return free_user, target_user, create_access_token({"sub": free_email})

async def test_free_chat_limits():
    db = get_db()
    free_user, target_user, token = setup_test_users(db)
    
    print(f"Testing Free User: {free_user.email} -> Target: {target_user.email}")
    
    async with websockets.connect(f"{WS_URL}/{token}") as websocket:
        # TEST 1: No Match - Should Fail
        print("\n[TEST 1] Sending message WITHOUT match...")
        msg = {"to": target_user.id, "content": "Hello, can I chat?"}
        await websocket.send(json.dumps(msg))
        
        response = await websocket.recv()
        data = json.loads(response)
        
        if data.get("type") == "error" and "mutual matches" in data.get("message", ""):
            print("SUCCESS: Message blocked as expected (No Match).")
        else:
            print(f"FAILURE: Unexpected response: {data}")
            return

        # TEST 2: With Match - Should Succeed
        print("\n[TEST 2] creating MATCH and retrying...")
        # Create accepted interest
        interest = models.Interest(sender_id=free_user.id, receiver_id=target_user.id, status="accepted")
        db.add(interest)
        db.commit()
        
        # Retry sending
        await websocket.send(json.dumps(msg))
        
        response2 = await websocket.recv()
        data2 = json.loads(response2)
        
        if data2.get("content") == "Hello, can I chat?": 
            # Note: WS code sends back the message to sender as confirmation? 
            # Yes: await manager.send_personal_message(json.dumps(response_data), user.id)
            print("SUCCESS: Message sent successfully (With Match).")
        else:
             print(f"FAILURE: Unexpected response with match: {data2}")

if __name__ == "__main__":
    asyncio.run(test_free_chat_limits())
