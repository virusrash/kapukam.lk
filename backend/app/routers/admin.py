from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from .. import models, database
from ..utils import get_password_hash
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from ..utils import SECRET_KEY, ALGORITHM
from typing import List
from pydantic import BaseModel

router = APIRouter(
    tags=["admin"]
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

# Admin authentication dependency
def get_current_admin(token: str = Depends(oauth2_scheme), db: Session = Depends(database.get_db)):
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
    
    # Check if user is admin or super_admin
    if user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    return user

# Pydantic schemas
class PasswordChange(BaseModel):
    new_password: str

class ReportStatusUpdate(BaseModel):
    status: str  # reviewed, resolved

class UserStatusUpdate(BaseModel):
    is_active: bool


# Statistics endpoint
@router.get("/stats")
def get_admin_stats(current_admin: models.User = Depends(get_current_admin), db: Session = Depends(database.get_db)):
    total_users = db.query(models.User).count()
    
    # Male/Female count from profiles
    male_count = db.query(models.Profile).filter(models.Profile.gender == "male").count()
    female_count = db.query(models.Profile).filter(models.Profile.gender == "female").count()
    
    # Pending reports
    pending_reports = db.query(models.Report).filter(models.Report.status == "pending").count()
    
    # Recent signups (last 7 days)
    from datetime import datetime, timedelta
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    recent_signups = db.query(models.User).filter(models.User.created_at >= seven_days_ago).count()
    
    return {
        "total_users": total_users,
        "male_count": male_count,
        "female_count": female_count,
        "pending_reports": pending_reports,
        "recent_signups": recent_signups
    }

# List all users
@router.get("/users")
def list_users(
    skip: int = 0, 
    limit: int = 50,
    current_admin: models.User = Depends(get_current_admin), 
    db: Session = Depends(database.get_db)
):
    users = db.query(models.User).offset(skip).limit(limit).all()
    
    user_list = []
    for user in users:
        profile = db.query(models.Profile).filter(models.Profile.user_id == user.id).first()
        user_list.append({
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "phone": user.phone,
            "role": user.role,
            "created_at": user.created_at,
            "is_active": user.is_active,
            "gender": profile.gender if profile else None,
            "photo": profile.photo if profile else None
        })
    
    return user_list

# Get full user details (for admin view)
@router.get("/users/{user_id}/details")
def get_user_details(
    user_id: int,
    current_admin: models.User = Depends(get_current_admin), 
    db: Session = Depends(database.get_db)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    profile = db.query(models.Profile).filter(models.Profile.user_id == user_id).first()
    
    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "phone": user.phone,
        "role": user.role,
        "is_active": user.is_active,
        "is_verified": user.is_verified,
        "created_at": user.created_at,
        "profile": {
            "gender": profile.gender if profile else None,
            "dob": profile.dob if profile else None,
            "district": profile.district if profile else None,
            "religion": profile.religion if profile else None,
            "language": profile.language if profile else None,
            "about": profile.about if profile else None,
            "photo": profile.photo if profile else None,
            "horoscope_photo_1": profile.horoscope_photo_1 if profile else None,
            "horoscope_photo_2": profile.horoscope_photo_2 if profile else None,
            "horoscope_photo_3": profile.horoscope_photo_3 if profile else None,
        } if profile else None
    }


# Utility to log admin actions
def log_admin_action(db: Session, admin_id: int, action: str, target_id: int, details: str, ip_address: str = None):
    log = models.SystemLog(
        admin_id=admin_id,
        action=action,
        target_id=target_id,
        details=details,
        ip_address=ip_address
    )
    db.add(log)
    db.commit()

# Delete user
@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    current_admin: models.User = Depends(get_current_admin), 
    db: Session = Depends(database.get_db)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Prevent deleting super admins
    if user.role == "super_admin":
        raise HTTPException(status_code=403, detail="Cannot delete super admin")
    
    # Delete user's profile, interests, messages
    db.query(models.Profile).filter(models.Profile.user_id == user_id).delete()
    db.query(models.Interest).filter(
        (models.Interest.sender_id == user_id) | (models.Interest.receiver_id == user_id)
    ).delete()
    db.query(models.Message).filter(
        (models.Message.sender_id == user_id) | (models.Message.receiver_id == user_id)
    ).delete()
    db.query(models.Report).filter(
        (models.Report.reporter_id == user_id) | (models.Report.reported_user_id == user_id)
    ).delete()
    
    user_name = user.full_name
    db.delete(user)
    db.commit()
    
    log_admin_action(db, current_admin.id, "DELETE_USER", user_id, f"Deleted user {user_name}")
    
    return {"message": "User deleted successfully"}

# Change user password
@router.put("/users/{user_id}/password")
def change_user_password(
    user_id: int,
    password_data: PasswordChange,
    current_admin: models.User = Depends(get_current_admin), 
    db: Session = Depends(database.get_db)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.password_hash = get_password_hash(password_data.new_password)
    db.commit()
    
    log_admin_action(db, current_admin.id, "CHANGE_PASSWORD", user_id, f"Changed password for {user.full_name}")
    
    return {"message": "Password changed successfully"}

# Toggle user status (Ban/Unban)
@router.put("/users/{user_id}/status")
def toggle_user_status(
    user_id: int,
    status_data: UserStatusUpdate,
    current_admin: models.User = Depends(get_current_admin), 
    db: Session = Depends(database.get_db)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Prevent banning super admins
    if user.role == "super_admin":
        raise HTTPException(status_code=403, detail="Cannot ban super admin")
    
    user.is_active = status_data.is_active
    db.commit()
    
    action = "activated" if user.is_active else "banned"
    log_admin_action(db, current_admin.id, "TOGGLE_STATUS", user_id, f"User {user.full_name} was {action}")
    
    return {"message": f"User {action} successfully"}

# Get all reports
@router.get("/reports")
def get_reports(
    status_filter: str = None,  # pending, reviewed, resolved
    current_admin: models.User = Depends(get_current_admin), 
    db: Session = Depends(database.get_db)
):
    query = db.query(models.Report)
    
    if status_filter:
        query = query.filter(models.Report.status == status_filter)
    
    reports = query.order_by(models.Report.created_at.desc()).all()
    
    report_list = []
    for report in reports:
        reporter = db.query(models.User).filter(models.User.id == report.reporter_id).first()
        reported_user = db.query(models.User).filter(models.User.id == report.reported_user_id).first()
        
        report_list.append({
            "id": report.id,
            "reporter_name": reporter.full_name if reporter else "Unknown",
            "reporter_email": reporter.email if reporter else "Unknown",
            "reported_user_name": reported_user.full_name if reported_user else "Unknown",
            "reported_user_email": reported_user.email if reported_user else "Unknown",
            "reported_user_id": report.reported_user_id,
            "reason": report.reason,
            "description": report.description,
            "status": report.status,
            "created_at": report.created_at
        })
    
    return report_list

# Update report status
@router.put("/reports/{report_id}")
def update_report_status(
    report_id: int,
    status_update: ReportStatusUpdate,
    current_admin: models.User = Depends(get_current_admin), 
    db: Session = Depends(database.get_db)
):
    report = db.query(models.Report).filter(models.Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    
    if status_update.status not in ["pending", "reviewed", "resolved"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    old_status = report.status
    report.status = status_update.status
    db.commit()
    
    log_admin_action(db, current_admin.id, "UPDATE_REPORT", report_id, f"Report status changed from {old_status} to {status_update.status}")
    
    return {"message": "Report status updated successfully"}

# Get System Logs
@router.get("/logs")
def get_system_logs(
    skip: int = 0,
    limit: int = 100,
    current_admin: models.User = Depends(get_current_admin),
    db: Session = Depends(database.get_db)
):
    logs = db.query(models.SystemLog).order_by(models.SystemLog.created_at.desc()).offset(skip).limit(limit).all()
    
    log_list = []
    for log in logs:
        admin = db.query(models.User).filter(models.User.id == log.admin_id).first()
        log_list.append({
            "id": log.id,
            "admin_name": admin.full_name if admin else "Unknown System",
            "action": log.action,
            "target_id": log.target_id,
            "details": log.details,
            "created_at": log.created_at
        })
    
    return log_list

# Heatmap Statistics
@router.get("/stats/heatmap")
def get_heatmap_stats(
    current_admin: models.User = Depends(get_current_admin), 
    db: Session = Depends(database.get_db)
):
    # Aggregate messages count by Day of Week and Hour
    # SQLite strftime: %w = Day of week (0-6, Sunday=0), %H = Hour (00-23)
    
    heatmap_data = db.query(
        func.strftime('%w', models.Message.timestamp).label('day'),
        func.strftime('%H', models.Message.timestamp).label('hour'),
        func.count(models.Message.id).label('count')
    ).group_by('day', 'hour').all()
    
    # Process into JSON friendly format
    result = []
    # Initialize grid with 0 to ensure all cells exist
    data_map = {}
    for row in heatmap_data:
        # SQLite might return strings for strftime results
        day = int(row.day) if row.day is not None else 0
        hour = int(row.hour) if row.hour is not None else 0
        data_map[(day, hour)] = row.count

    for day in range(7):
        for hour in range(24):
            result.append({
                "day": day,
                "hour": hour,
                "value": data_map.get((day, hour), 0)
            })
            
    return result

# Comprehensive Dashboard Analytics
@router.get("/stats/analytics")
def get_dashboard_analytics(
    current_admin: models.User = Depends(get_current_admin), 
    db: Session = Depends(database.get_db)
):
    from datetime import datetime, timedelta
    
    # 1. Activity Trend (Last 7 Days)
    today = datetime.utcnow().date()
    activity_data = []
    
    # We query the last 7 days message counts
    seven_days_ago = today - timedelta(days=7)
    
    # SQLite: func.date returns string YYYY-MM-DD
    activity_query = db.query(
        func.date(models.Message.timestamp).label('day'),
        func.count(models.Message.id).label('count')
    ).filter(models.Message.timestamp >= seven_days_ago)\
     .group_by('day').all()
     
    activity_map = {row.day: row.count for row in activity_query}
    
    # Ensure we have all 7 days even if 0
    for i in range(6, -1, -1):
        d = today - timedelta(days=i)
        d_str = d.strftime("%Y-%m-%d")
        activity_data.append({
            "name": d.strftime("%a"), # Mon, Tue, etc
            "full_date": d.strftime("%d %b"),
            "messages": activity_map.get(d_str, 0)
        })

    # 2. Demographics (Gender)
    males = db.query(models.Profile).filter(models.Profile.gender == "Male").count()
    females = db.query(models.Profile).filter(models.Profile.gender == "Female").count()
    
    # 3. Top Districts
    districts_query = db.query(
        models.Profile.district,
        func.count(models.Profile.id).label('count')
    ).group_by(models.Profile.district)\
     .order_by(func.count(models.Profile.id).desc())\
     .limit(5).all()
     
    districts_data = [
        {"name": d.district if d.district else "Other", "value": d.count} 
        for d in districts_query
    ]

    return {
        "activity": activity_data,
        "demographics": {
            "male": males,
            "female": females,
            "total": males + females
        },
        "districts": districts_data
    }
