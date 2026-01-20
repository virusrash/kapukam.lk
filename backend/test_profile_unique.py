import requests
from app.utils import create_access_token
from app import models, database
from sqlalchemy.orm import Session
from datetime import datetime

BASE_URL = "http://127.0.0.1:8000/api"

def get_db():
    return next(database.get_db())

def setup_data(db: Session):
    # Viewer
    email = "unique_viewer@example.com"
    viewer = db.query(models.User).filter(models.User.email == email).first()
    if not viewer:
        viewer = models.User(email=email, full_name="Unique Viewer", plan_type="basic", password_hash="hash")
        db.add(viewer)
        db.commit()
    
    # Reset state
    viewer.views_count = 0
    viewer.plan_type = "basic" # Limit 50
    db.query(models.ProfileView).filter(models.ProfileView.viewer_id == viewer.id).delete()
    db.commit()
    
    # Targets
    targets = []
    for i in range(3):
        t_email = f"target_Unique_{i}@example.com"
        target = db.query(models.User).filter(models.User.email == t_email).first()
        if not target:
            target = models.User(email=t_email, full_name=f"Target {i}", password_hash="hash")
            db.add(target)
            db.commit()
            
            # Ensure profile exists
            if not db.query(models.Profile).filter(models.Profile.user_id == target.id).first():
                prof = models.Profile(user_id=target.id, gender="Female", district="Colombo")
                db.add(prof)
                db.commit()
                
        # Get profile ID
        prof = db.query(models.Profile).filter(models.Profile.user_id == target.id).first()
        targets.append(prof.id)
        
    token = create_access_token({"sub": email})
    return viewer, targets, token

def test_unique_views():
    db = get_db()
    viewer, targets, token = setup_data(db)
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. View Target 0 (New)
    print("\n[TEST 1] Viewing Profile A (New)...")
    res = requests.get(f"{BASE_URL}/profiles/{targets[0]}", headers=headers)
    db.refresh(viewer)
    print(f"Status: {res.status_code}, Count: {viewer.views_count} (Expected: 1)")
    if viewer.views_count != 1: return
    
    # 2. View Target 0 Again (Repeat)
    print("\n[TEST 2] Viewing Profile A Again (Repeat)...")
    res = requests.get(f"{BASE_URL}/profiles/{targets[0]}", headers=headers)
    db.refresh(viewer)
    print(f"Status: {res.status_code}, Count: {viewer.views_count} (Expected: 1)")
    if viewer.views_count != 1: return
    
    # 3. View Target 1 (New)
    print("\n[TEST 3] Viewing Profile B (New)...")
    res = requests.get(f"{BASE_URL}/profiles/{targets[1]}", headers=headers)
    db.refresh(viewer)
    print(f"Status: {res.status_code}, Count: {viewer.views_count} (Expected: 2)")
    if viewer.views_count != 2: return
    
    # 4. Set Limit to 2 (Simulate limit reached)
    print("\n[TEST 4] Simulating Limit Reached (Limit=2, Used=2)...")
    # Basic is 50, let's artificially set count to 50
    viewer.views_count = 50
    db.commit()
    
    # 5. View Target 0 (Already Unlocked) -> Should Succeed
    print("\n[TEST 5] Viewing Profile A (Already Unlocked) with Limit Reached...")
    res = requests.get(f"{BASE_URL}/profiles/{targets[0]}", headers=headers)
    print(f"Status: {res.status_code} (Expected: 200)")
    
    # 6. View Target 2 (New) -> Should Fail
    print("\n[TEST 6] Viewing Profile C (New) with Limit Reached...")
    res = requests.get(f"{BASE_URL}/profiles/{targets[2]}", headers=headers)
    print(f"Status: {res.status_code} (Expected: 403)")

if __name__ == "__main__":
    test_unique_views()
