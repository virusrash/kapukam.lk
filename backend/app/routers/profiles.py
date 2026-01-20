
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .. import models, schemas, database
from ..utils import get_password_hash # If needed later, currently using jwt sub

# JWT Deps
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from ..utils import SECRET_KEY, ALGORITHM

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

router = APIRouter(
    tags=["profiles"]
)

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(database.get_db)):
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

@router.get("/me", response_model=schemas.ProfileResponse)
def read_users_me(current_user: models.User = Depends(get_current_user), db: Session = Depends(database.get_db)):
    from sqlalchemy.orm import joinedload
    
    profile = db.query(models.Profile).options(joinedload(models.Profile.user)).filter(models.Profile.user_id == current_user.id).first()
    if not profile:
        # Create default profile if missing? Or 404. Let's return 404 for now but usually register creates it
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile

@router.post("/me", response_model=schemas.ProfileResponse)
def update_user_me(profile_update: schemas.ProfileUpdate, current_user: models.User = Depends(get_current_user), db: Session = Depends(database.get_db)):
    profile = db.query(models.Profile).filter(models.Profile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    update_data = profile_update.dict(exclude_unset=True)
    
    for key, value in update_data.items():
        setattr(profile, key, value)
    
    db.add(profile)
    db.commit()
    db.refresh(profile)
    db.refresh(profile)
    return profile



@router.get("/public", response_model=list[schemas.ProfileResponse])
def read_public_profiles(
    gender: str = None, 
    district: str = None, 
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(database.get_db)
):
    from sqlalchemy.orm import joinedload
    
    target_gender = gender
    
    # Get current user's profile to know their gender
    my_profile = db.query(models.Profile).filter(models.Profile.user_id == current_user.id).first()
    
    if not target_gender and my_profile:
        if my_profile.gender == "Male":
            target_gender = "Female"
        elif my_profile.gender == "Female":
            target_gender = "Male"
    
    # Query: Filter out self and eagerly load user relationship. Also exclude Admins.
    query = db.query(models.Profile).options(joinedload(models.Profile.user)).join(models.User).filter(
        models.User.id != current_user.id,
        models.User.role.notin_(["admin", "super_admin"])
    )
    
    # Filter by gender if set
    if target_gender and target_gender != "All":
        query = query.filter(models.Profile.gender == target_gender)
        
    # Filter by district if set
    if district and district != "All Districts":
        query = query.filter(models.Profile.district == district)
        

    return query.all()


@router.get("/{id}", response_model=schemas.ProfileResponse)
def read_profile(
    id: int, 
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(database.get_db)
):
    from datetime import datetime
    from ..routers.subscription import SUBSCRIPTION_PLANS, check_and_reset_monthly_limits
    
    # Check and reset monthly limits if needed
    check_and_reset_monthly_limits(current_user, db)
    
    # Get the profile
    profile = db.query(models.Profile).filter(models.Profile.id == id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
        
    # Get user's plan
    plan = SUBSCRIPTION_PLANS.get(current_user.plan_type, SUBSCRIPTION_PLANS["free"])
    
    # Logic:
    # 1. Viewing own profile -> Free, no count.
    # 2. ALREADY viewed profile -> Free, no count (update timestamp).
    # 3. NEW profile -> Check Limit. If OK -> Count + 1.
    
    if profile.user_id != current_user.id:
        # Check if already viewed (Lifetime check for "Unlock" behavior)
        existing_view = db.query(models.ProfileView).filter(
            models.ProfileView.viewer_id == current_user.id,
            models.ProfileView.viewed_profile_id == id
        ).first()
        
        if existing_view:
            # Already viewed: Just update timestamp (optional, good for history)
            existing_view.viewed_at = datetime.utcnow()
            db.commit()
        else:
            # New View: Enforce Limit Here (Bypass for Admins)
            is_admin = current_user.role in ["admin", "super_admin"]
            
            if not is_admin and plan["view_limit"] is not None and current_user.views_count >= plan["view_limit"]:
                raise HTTPException(
                    status_code=403, 
                    detail=f"You have reached your monthly profile view limit of {plan['view_limit']}. Please upgrade your plan to view more profiles."
                )
            
            # Record the view
            new_view = models.ProfileView(
                viewer_id=current_user.id,
                viewed_profile_id=id
            )
            db.add(new_view)
            
            # Increment the user's view count
            current_user.views_count += 1
            db.commit()
    
    return profile

# Report a profile
@router.post("/{profile_id}/report")
def report_profile(
    profile_id: int,
    reason: str,
    description: str = None,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(database.get_db)
):
    # Check if profile exists
    profile = db.query(models.Profile).filter(models.Profile.id == profile_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    # Create report  
    new_report = models.Report(
        reporter_id=current_user.id,
        reported_user_id=profile.user_id,
        reason=reason,
        description=description
    )
    db.add(new_report)
    db.commit()
    db.refresh(new_report)
    
    return {"message": "Report submitted successfully", "report_id": new_report.id}


# Get Support Admin ID
# Get Support Admin ID with Details
@router.get("/support/contact-id")
def get_support_admin_id(db: Session = Depends(database.get_db)):
    # Find the first super admin
    admin = db.query(models.User).filter(models.User.role == "super_admin").first()
    if not admin:
        # Fallback to any admin
        admin = db.query(models.User).filter(models.User.role == "admin").first()
    
    if not admin:
        raise HTTPException(status_code=404, detail="No support admin available")
    
    # Get profile photo if available
    profile = db.query(models.Profile).filter(models.Profile.user_id == admin.id).first()
    photo = profile.photo if profile else None
        
    return {
        "admin_id": admin.id,
        "name": admin.full_name,
        "photo": photo
    }
