from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_, case
from .. import models, database, schemas
from datetime import datetime
import json
from jose import JWTError, jwt
from ..utils import SECRET_KEY, ALGORITHM

router = APIRouter(
    tags=["chat"]
)

# --- WebSocket Manager ---
class ConnectionManager:
    def __init__(self):
        # Map user_id to list of active websockets (one user might have multiple tabs)
        self.active_connections: dict[int, list[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        self.active_connections[user_id].append(websocket)

    def disconnect(self, websocket: WebSocket, user_id: int):
        if user_id in self.active_connections:
            if websocket in self.active_connections[user_id]:
                self.active_connections[user_id].remove(websocket)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]

    async def send_personal_message(self, message: str, user_id: int):
        if user_id in self.active_connections:
            for connection in self.active_connections[user_id]:
                await connection.send_text(message)

manager = ConnectionManager()

# --- Auth Helper for REST ---
from fastapi.security import OAuth2PasswordBearer
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

def get_current_user_local(token: str = Depends(oauth2_scheme), db: Session = Depends(database.get_db)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

# --- Auth Helper for WebSocket ---
async def get_current_user_ws(token: str, db: Session):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            return None
    except JWTError:
        return None
    
    user = db.query(models.User).filter(models.User.email == email).first()
    return user

# --- REST Endpoints ---

@router.get("/history/{other_user_id}", response_model=list[schemas.MessageResponse])
def get_chat_history(
    other_user_id: int, 
    current_user: models.User = Depends(get_current_user_local), 
    db: Session = Depends(database.get_db)
):
    # Fetch messages where (sender=me AND receiver=other) OR (sender=other AND receiver=me)
    # Fetch messages where (sender=me AND receiver=other AND not deleted_by_me) 
    # OR (sender=other AND receiver=me AND not deleted_by_me)
    
    messages = db.query(models.Message).filter(
        or_(
            and_(
                models.Message.sender_id == current_user.id, 
                models.Message.receiver_id == other_user_id,
                models.Message.deleted_by_sender == False
            ),
            and_(
                models.Message.sender_id == other_user_id, 
                models.Message.receiver_id == current_user.id,
                models.Message.deleted_by_receiver == False
            )
        )
    ).order_by(models.Message.timestamp.asc()).all()
    
    # Mark messages as read where I am receiver
    db.query(models.Message).filter(
        models.Message.sender_id == other_user_id,
        models.Message.receiver_id == current_user.id,
        models.Message.is_read == False
    ).update({models.Message.is_read: True}, synchronize_session=False)
    db.commit()
    
    return messages

@router.post("/send", response_model=schemas.MessageResponse)
def send_message_rest(
    message_data: dict, # {receiver_id: int, content: str}
    current_user: models.User = Depends(get_current_user_local),
    db: Session = Depends(database.get_db)
):
    from ..routers.subscription import SUBSCRIPTION_PLANS, check_and_reset_monthly_limits
    
    receiver_id = message_data.get("receiver_id")
    content = message_data.get("content")
    
    if not receiver_id or not content:
        raise HTTPException(status_code=400, detail="Missing data")
    
    # Check and reset monthly limits if needed
    check_and_reset_monthly_limits(current_user, db)
    
    # Get user's plan
    plan = SUBSCRIPTION_PLANS.get(current_user.plan_type, SUBSCRIPTION_PLANS["free"])
    
    # Check if this is a new conversation
    existing_conversation = db.query(models.Message).filter(
        or_(
            and_(models.Message.sender_id == current_user.id, models.Message.receiver_id == receiver_id),
            and_(models.Message.sender_id == receiver_id, models.Message.receiver_id == current_user.id)
        )
    ).first()
    
    # Determine if this is an Admin interaction
    is_admin_interaction = False
    
    # Check if sender is admin
    if current_user.role in ["admin", "super_admin"]:
        is_admin_interaction = True
    else:
        # Check if receiver is admin
        receiver_user = db.query(models.User).filter(models.User.id == receiver_id).first()
        if receiver_user and receiver_user.role in ["admin", "super_admin"]:
            is_admin_interaction = True
    
    if not existing_conversation and not is_admin_interaction:
        # Free Plan: Mutual Matches Only
        if plan["name"] == "free":
            is_matched = db.query(models.Interest).filter(
                or_(
                    and_(models.Interest.sender_id == current_user.id, models.Interest.receiver_id == receiver_id, models.Interest.status == 'accepted'),
                    and_(models.Interest.sender_id == receiver_id, models.Interest.receiver_id == current_user.id, models.Interest.status == 'accepted')
                )
            ).first()
            
            if not is_matched:
                raise HTTPException(
                    status_code=403,
                    detail="Free members can only chat with mutual matches. Please upgrade to start conversations with anyone."
                )

        # Chat Limits for other plans
        if plan["chat_limit"] is not None:
            # Count active conversations
            messages = db.query(models.Message).filter(
                or_(
                    and_(models.Message.sender_id == current_user.id, models.Message.deleted_by_sender == False),
                    and_(models.Message.receiver_id == current_user.id, models.Message.deleted_by_receiver == False)
                )
            ).all()
            
            # Get unique conversation partners
            conversation_partners = set()
            for msg in messages:
                partner_id = msg.receiver_id if msg.sender_id == current_user.id else msg.sender_id
                conversation_partners.add(partner_id)
            
            active_chats = len(conversation_partners)
            
            if active_chats >= plan["chat_limit"]:
                raise HTTPException(
                    status_code=403,
                    detail=f"You have reached your chat limit of {plan['chat_limit']} conversations. Please upgrade your plan to chat with more people."
                )

    # Save to DB
    new_msg = models.Message(
        sender_id=current_user.id,
        receiver_id=receiver_id,
        content=content
    )
    db.add(new_msg)
    db.commit()
    db.refresh(new_msg) # Get ID and timestamp

    # Notify Receiver via WebSocket if online
    # Using async functionality via a helper or run_in_executor might be needed but for simple sync path:
    # We can't await here easily in sync path. 
    # Actually, let's keep it simple: The REST endpoint saves it. The frontend polls or uses WS for receiving.
    return new_msg

@router.get("/unread-total")
def get_unread_total(
    current_user: models.User = Depends(get_current_user_local),
    db: Session = Depends(database.get_db)
):
    count = db.query(models.Message).filter(
        models.Message.receiver_id == current_user.id,
        models.Message.is_read == False,
        models.Message.deleted_by_receiver == False
    ).count()
    return {"total": count}

@router.get("/conversations")
def get_conversations(
    current_user: models.User = Depends(get_current_user_local),
    db: Session = Depends(database.get_db)
):
    # Fetch all messages involving the current user (sent or received) and NOT deleted by them
    messages = db.query(models.Message).filter(
        or_(
            and_(models.Message.sender_id == current_user.id, models.Message.deleted_by_sender == False),
            and_(models.Message.receiver_id == current_user.id, models.Message.deleted_by_receiver == False)
        )
    ).order_by(models.Message.timestamp.desc()).all()
    
    conversations = {}
    for msg in messages:
        # Determine the 'other' user ID
        partner_id = msg.receiver_id if msg.sender_id == current_user.id else msg.sender_id
        
        if partner_id not in conversations:
            partner = db.query(models.User).filter(models.User.id == partner_id).first()
            if not partner: continue
            
            partner_profile = db.query(models.Profile).filter(models.Profile.user_id == partner_id).first()
            
            # Count unread from this partner
            unread_count = db.query(models.Message).filter(
                models.Message.sender_id == partner_id,
                models.Message.receiver_id == current_user.id,
                models.Message.is_read == False,
                models.Message.deleted_by_receiver == False
            ).count()
            
            conversations[partner_id] = {
                "id": partner_id,
                "name": partner.full_name,
                "photo": partner_profile.photo if partner_profile else None,
                "last_message": msg.content,
                "timestamp": msg.timestamp,
                "unread_count": unread_count
            }
            
    return list(conversations.values())

@router.delete("/history/{other_user_id}")
def clear_chat_history(
    other_user_id: int,
    current_user: models.User = Depends(get_current_user_local),
    db: Session = Depends(database.get_db)
):
    # Retrieve messages to delete (or mark deleted)
    # For true "clear chat", we should delete messages where I am sender or receiver with this person.
    # Note: If I delete, does it delete for the OTHER person? 
    # Usually "Clear Chat" is local. But for simple implementation, we might delete from DB.
    # "message delete wenna baa message thiyenna ona eyala clear karanakan" -> Persist until CLEARED.
    # So if one clears, maybe both lose it? Or separate "deleted_by_sender", "deleted_by_receiver" flags.
    # For MVP, let's just DELETE them from DB (both lose history).
    # Or better: DELETE from table.
    
    # Soft delete: Update flags instead of physical delete
    
    # 1. Update messages where I am sender -> set deleted_by_sender = True
    db.query(models.Message).filter(
        models.Message.sender_id == current_user.id,
        models.Message.receiver_id == other_user_id
    ).update({models.Message.deleted_by_sender: True}, synchronize_session=False)

    # 2. Update messages where I am receiver -> set deleted_by_receiver = True
    db.query(models.Message).filter(
        models.Message.sender_id == other_user_id,
        models.Message.receiver_id == current_user.id
    ).update({models.Message.deleted_by_receiver: True}, synchronize_session=False)
    
    db.commit()
    return {"message": "Chat history cleared for you"}

# --- WebSocket Endpoint ---

@router.websocket("/ws/{token}")
async def websocket_endpoint(websocket: WebSocket, token: str, db: Session = Depends(database.get_db)):
    from ..routers.subscription import SUBSCRIPTION_PLANS, check_and_reset_monthly_limits
    user = await get_current_user_ws(token, db)
    if not user:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    await manager.connect(websocket, user.id)
    try:
        while True:
            data = await websocket.receive_text()
            # Expecting JSON: {"to": user_id, "content": "hello"}
            try:
                msg_obj = json.loads(data)
                receiver_id = int(msg_obj["to"])
                content = msg_obj["content"]
                
                # --- LIMIT CHECK START ---
                # Check and reset limits
                check_and_reset_monthly_limits(user, db)
                
                # Get plan
                plan = SUBSCRIPTION_PLANS.get(user.plan_type, SUBSCRIPTION_PLANS["free"])
                
                # Check if new conversation
                existing_conversation = db.query(models.Message).filter(
                    or_(
                        and_(models.Message.sender_id == user.id, models.Message.receiver_id == receiver_id),
                        and_(models.Message.sender_id == receiver_id, models.Message.receiver_id == user.id)
                    )
                ).first()
                
                # Determine if this is an Admin interaction (WS)
                is_admin_interaction = False
                if user.role in ["admin", "super_admin"]:
                    is_admin_interaction = True
                else:
                    receiver_user_ws = db.query(models.User).filter(models.User.id == receiver_id).first()
                    if receiver_user_ws and receiver_user_ws.role in ["admin", "super_admin"]:
                        is_admin_interaction = True
                
                if not existing_conversation and not is_admin_interaction:
                    # New chat - check limits
                    
                    # 1. Free Plan Check
                    if plan["name"] == "free":
                        is_matched = db.query(models.Interest).filter(
                            or_(
                                and_(models.Interest.sender_id == user.id, models.Interest.receiver_id == receiver_id, models.Interest.status == 'accepted'),
                                and_(models.Interest.sender_id == receiver_id, models.Interest.receiver_id == user.id, models.Interest.status == 'accepted')
                            )
                        ).first()
                        
                        if not is_matched:
                            error_msg = {
                                "type": "error",
                                "code": "LIMIT_EXCEEDED",
                                "message": "Free members can only chat with mutual matches. Please upgrade."
                            }
                            await manager.send_personal_message(json.dumps(error_msg), user.id)
                            continue # SKIP SAVING

                    # 2. Numerical Limit Check
                    if plan["chat_limit"] is not None:
                        # Count active conversations
                        messages = db.query(models.Message).filter(
                             or_(
                                and_(models.Message.sender_id == user.id, models.Message.deleted_by_sender == False),
                                and_(models.Message.receiver_id == user.id, models.Message.deleted_by_receiver == False)
                            )
                        ).all()
                        
                        conversation_partners = set()
                        for msg in messages:
                            partner_id = msg.receiver_id if msg.sender_id == user.id else msg.sender_id
                            conversation_partners.add(partner_id)
                        
                        # Add current receiver to check (since it's not in DB yet)
                        # Actually we are checking if adding this NEW one would exceed limit
                        # active_chats = len(conversation_partners)
                        
                        if len(conversation_partners) >= plan["chat_limit"]:
                            error_msg = {
                                "type": "error",
                                "code": "LIMIT_EXCEEDED",
                                "message": f"You have reached your limit of {plan['chat_limit']} chats. Please upgrade to Premium."
                            }
                            await manager.send_personal_message(json.dumps(error_msg), user.id)
                            continue # SKIP SAVING
                # --- LIMIT CHECK END ---

                # Save to DB
                new_msg = models.Message(
                    sender_id=user.id,
                    receiver_id=receiver_id,
                    content=content
                )
                db.add(new_msg)
                db.commit()
                db.refresh(new_msg)
                
                response_data = {
                    "id": new_msg.id,
                    "sender_id": user.id,
                    "receiver_id": receiver_id,
                    "content": content,
                    "timestamp": new_msg.timestamp.isoformat(),
                    "is_read": False
                }
                
                # Send to Recipient
                await manager.send_personal_message(json.dumps(response_data), receiver_id)
                
                # Send confirmation to Sender (so they see it 'delivered'/'sent')
                await manager.send_personal_message(json.dumps(response_data), user.id)
                
            except Exception as e:
                print(f"WS Error: {e}")
                
    except WebSocketDisconnect:
        manager.disconnect(websocket, user.id)
