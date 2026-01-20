from sqlalchemy.orm import Session
from sqlalchemy import or_, and_, func
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import models, database

def debug_query():
    db = next(database.get_db())
    # Assuming user 1 - testuser@gmail.com
    current_user = db.query(models.User).filter(models.User.email == "testuser@gmail.com").first()
    if not current_user:
        print("User not found")
        return

    print(f"Debugging query for user ID: {current_user.id}")
    
    try:
        subq = db.query(
            models.Message.id,
            models.Message.sender_id,
            models.Message.receiver_id,
            models.Message.content,
            models.Message.timestamp,
            func.case(
                [
                    (models.Message.sender_id == current_user.id, models.Message.receiver_id)
                ],
                else_=models.Message.sender_id
            ).label('partner_id')
        ).filter(
            or_(
                and_(models.Message.sender_id == current_user.id, models.Message.deleted_by_sender == False),
                and_(models.Message.receiver_id == current_user.id, models.Message.deleted_by_receiver == False)
            )
        ).subquery()

        all_involved = db.query(subq).order_by(subq.c.timestamp.desc()).all()
        print(f"Found {len(all_involved)} message records.")
        
    except Exception as e:
        print(f"❌ Query Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    debug_query()
