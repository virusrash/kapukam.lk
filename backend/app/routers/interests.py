from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .. import models, database
from .profiles import get_current_user # Attempt to import, otherwise will copy
# Actually better to copy or move to deps, but I'll try to import from profiles first OR just copy to avoid circular import issues if profiles imports something else.
# Safest is to copy get_current_user logic or create a deps.py. 
# Let's copy specifically for this task to avoid breaking changes elsewhere.

from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from ..utils import SECRET_KEY, ALGORITHM

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

router = APIRouter(
    prefix="/interests",
    tags=["interests"]
)

def get_current_user_local(token: str = Depends(oauth2_scheme), db: Session = Depends(database.get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        raise credentials_exception
    return user

@router.post("/{receiver_id}")
def send_interest(
    receiver_id: int, 
    current_user: models.User = Depends(get_current_user_local), 
    db: Session = Depends(database.get_db)
):
    # Check if sending to self
    if current_user.id == receiver_id:
        raise HTTPException(status_code=400, detail="Cannot send interest to yourself")

    # Check if receiver exists
    receiver = db.query(models.User).filter(models.User.id == receiver_id).first()
    if not receiver:
        raise HTTPException(status_code=404, detail="User not found")

    # Check if already sent
    existing = db.query(models.Interest).filter(
        models.Interest.sender_id == current_user.id,
        models.Interest.receiver_id == receiver_id
    ).first()

    if existing:
        return {"message": "Interest already sent", "status": existing.status}

    new_interest = models.Interest(
        sender_id=current_user.id,
        receiver_id=receiver_id,
        status="pending"
    )
    db.add(new_interest)
    db.commit()
    return {"message": "Interest sent successfully", "status": "pending"}

@router.get("/check/{profile_id}")
def check_interest_status(
    profile_id: int,
    current_user: models.User = Depends(get_current_user_local),
    db: Session = Depends(database.get_db)
):
    # Need to find user_id from profile_id
    profile = db.query(models.Profile).filter(models.Profile.id == profile_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
        
    receiver_id = profile.user_id
    
    interest = db.query(models.Interest).filter(
        models.Interest.sender_id == current_user.id,
        models.Interest.receiver_id == receiver_id
    ).first()
    
    if interest:
        return {"status": interest.status, "sent": True}
    return {"status": None, "sent": False}
