from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..deps import get_db
from ..models import User, Profile
from ..schemas import UserCreate, UserLogin, UserOut, TokenOut, RegisterRequest
from ..auth import hash_password, verify_password, create_access_token

router = APIRouter()

@router.post("/register", response_model=UserOut)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    if not payload.email and not payload.phone:
        raise HTTPException(status_code=400, detail="Email or phone required")

    if payload.email:
        existing = db.query(User).filter(User.email == payload.email).first()
        if existing:
            raise HTTPException(status_code=409, detail="Email already registered")

    if payload.phone:
        existing = db.query(User).filter(User.phone == payload.phone).first()
        if existing:
            raise HTTPException(status_code=409, detail="Phone already registered")

    # 1. Create User
    user = User(
        role="user",
        full_name=payload.full_name,
        email=payload.email,
        phone=payload.phone,
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # 2. Create Profile
    profile = Profile(
        user_id=user.id,
        gender=payload.gender,
        dob=payload.dob,
        district=payload.district,
        religion=payload.religion,
        caste=payload.caste,
        city=payload.city,
        education=payload.education,
        profession=payload.profession,
        height=payload.height,
        photo=payload.photo,
        about=payload.about,
    )
    db.add(profile)
    db.commit()
    
    return user

@router.post("/login", response_model=TokenOut)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    if not payload.email and not payload.phone:
        raise HTTPException(status_code=400, detail="Email or phone required")

    user = None
    if payload.email:
        user = db.query(User).filter(User.email == payload.email).first()
    if not user and payload.phone:
        user = db.query(User).filter(User.phone == payload.phone).first()

    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token({"sub": str(user.id), "role": user.role})
    return {"access_token": token, "token_type": "bearer"}
