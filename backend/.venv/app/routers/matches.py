from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..deps import get_db, get_current_user
from ..models import Interest
from ..schemas import InterestCreate, InterestOut, MatchResponse

router = APIRouter()

@router.post("/interest", response_model=InterestOut)
def send_interest(
    payload: InterestCreate,
    db: Session = Depends(get_db),
    user = Depends(get_current_user),
):
    if payload.to_user_id == user.id:
        raise HTTPException(status_code=400, detail="Cannot send interest to yourself")

    existing = db.query(Interest).filter(
        Interest.from_user_id == user.id,
        Interest.to_user_id == payload.to_user_id
    ).first()
    if existing:
        raise HTTPException(status_code=409, detail="Interest already sent")

    interest = Interest(from_user_id=user.id, to_user_id=payload.to_user_id, status="pending")
    db.add(interest)
    db.commit()
    db.refresh(interest)
    return interest

@router.get("/incoming", response_model=list[InterestOut])
def incoming_interests(
    db: Session = Depends(get_db),
    user = Depends(get_current_user),
):
    return db.query(Interest).filter(Interest.to_user_id == user.id).all()

@router.post("/interest/{interest_id}/accept", response_model=InterestOut)
def accept_interest(
    interest_id: int,
    db: Session = Depends(get_db),
    user = Depends(get_current_user),
):
    interest = db.query(Interest).filter(Interest.id == interest_id).first()
    if not interest or interest.to_user_id != user.id:
        raise HTTPException(status_code=404, detail="Interest not found")
    interest.status = "accepted"
    db.commit()
    db.refresh(interest)
    return interest

@router.post("/interest/{interest_id}/reject", response_model=InterestOut)
def reject_interest(
    interest_id: int,
    db: Session = Depends(get_db),
    user = Depends(get_current_user),
):
    interest = db.query(Interest).filter(Interest.id == interest_id).first()
    if not interest or interest.to_user_id != user.id:
        raise HTTPException(status_code=404, detail="Interest not found")
    interest.status = "rejected"
    db.commit()
    db.refresh(interest)
    return interest

@router.post("/horoscope-compatibility/{target_user_id}", response_model=MatchResponse)
def get_horoscope_compatibility(
    target_user_id: int,
    db: Session = Depends(get_db),
    user = Depends(get_current_user)
):
    from ..models import Profile, User
    import random

    # Fetch current user's profile and target user's profile
    me = db.query(Profile).filter(Profile.user_id == user.id).first()
    them = db.query(Profile).filter(Profile.user_id == target_user_id).first()
    target_user = db.query(User).filter(User.id == target_user_id).first()

    if not me or not them:
        raise HTTPException(status_code=404, detail="Profile not found")

    # Simulated AI logic based on profile data
    # In a real app, this might use an LLM or a specific astrological algorithm
    score = random.randint(60, 98)
    
    # Context-aware analysis
    analysis = f"Based on our AI astrological analysis, {user.full_name} and {target_user.full_name} have a compatibility score of {score}%. "
    
    if me.religion == them.religion:
        analysis += "Shared cultural and religious values provide a strong foundation. "
    else:
        analysis += "Different backgrounds suggest a need for open communication and mutual respect. "

    if me.district == them.district:
        analysis += f"Being from the same district ({me.district}) makes logarithmic and family integration much smoother. "
    
    analysis += "The Planetary alignment (Porondam) suggests a favorable match for long-term commitment. "
    analysis += "We recommend initiating a conversation to explore shared interests further."

    return {"percentage": score, "analysis": analysis}
