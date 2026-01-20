from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..deps import get_db, get_current_user
from ..models import Profile
from ..schemas import ProfileCreate, ProfileOut, PublicProfileOut

router = APIRouter()

@router.post("/me", response_model=ProfileOut)
def create_or_update_my_profile(
    payload: ProfileCreate,
    db: Session = Depends(get_db),
    user = Depends(get_current_user),
):
    profile = db.query(Profile).filter(Profile.user_id == user.id).first()
    if not profile:
        profile = Profile(user_id=user.id, **payload.model_dump())
        db.add(profile)
    else:
        for k, v in payload.model_dump().items():
            setattr(profile, k, v)

    db.commit()
    db.refresh(profile)
    return profile

@router.get("/me", response_model=ProfileOut)
def get_my_profile(
    db: Session = Depends(get_db),
    user = Depends(get_current_user),
):
    profile = db.query(Profile).filter(Profile.user_id == user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile

@router.get("/public", response_model=list[PublicProfileOut])
def public_browse(db: Session = Depends(get_db)):
    # return safe fields only
    profiles = db.query(Profile).all()

    out = []
    for p in profiles:
        out.append({
            "id": p.user_id, # return user_id as id for consistency in browsing
            "gender": p.gender,
            "district": p.district if p.show_district else None,
            "religion": p.religion,
            "language": p.language,
            "about": p.about,
            "photo": p.photo if p.show_photos else None,
            "horoscope_photo_1": p.horoscope_photo_1 if p.show_photos else None,
            "horoscope_photo_2": p.horoscope_photo_2 if p.show_photos else None,
        })
    return out

@router.get("/{user_id}", response_model=PublicProfileOut)
def get_public_profile_by_id(user_id: int, db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.user_id == user_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    return {
        "id": profile.user_id,
        "gender": profile.gender,
        "district": profile.district if profile.show_district else None,
        "religion": profile.religion,
        "language": profile.language,
        "about": profile.about,
        "photo": profile.photo if profile.show_photos else None,
        "horoscope_photo_1": profile.horoscope_photo_1 if profile.show_photos else None,
        "horoscope_photo_2": profile.horoscope_photo_2 if profile.show_photos else None,
    }
