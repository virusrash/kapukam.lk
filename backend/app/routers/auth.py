
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .. import models, schemas, utils, database

router = APIRouter(tags=["auth"])

@router.post("/login", response_model=schemas.Token)
def login(request: schemas.LoginRequest, db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.email == request.email).first()
    if not user:
        raise HTTPException(status_code=400, detail="Invalid Credentials")
    
    if not utils.verify_password(request.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Invalid Credentials")
    
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Your account has been banned. Please contact support.")
    
    # Store user ID in token sub instead of email if preferable, but sticking to email for now
    access_token = utils.create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer", "role": user.role, "user_id": user.id}

@router.post("/register", response_model=schemas.Token)
def register(request: schemas.RegisterRequest, db: Session = Depends(database.get_db)):
    # Check if user exists
    if db.query(models.User).filter(models.User.email == request.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = utils.get_password_hash(request.password)
    new_user = models.User(
        full_name=request.full_name,
        email=request.email,
        phone=request.phone,
        password_hash=hashed_password
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    new_profile = models.Profile(
        user_id=new_user.id,
        gender=request.gender,
        dob=request.dob,
        district=request.district,
        religion=request.religion,
        caste=request.caste,
        city=request.city,
        education=request.education,
        profession=request.profession,
        height=request.height,
        language="Sinhala", # Default
        about=request.about
    )
    db.add(new_profile)
    db.commit()
    
    access_token = utils.create_access_token(data={"sub": new_user.email})
    return {"access_token": access_token, "token_type": "bearer", "role": "user", "user_id": new_user.id}
