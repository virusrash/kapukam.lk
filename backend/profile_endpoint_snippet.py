
@router.get("/{id}", response_model=schemas.ProfileResponse)
def read_profile(id: int, db: Session = Depends(database.get_db)):
    profile = db.query(models.Profile).filter(models.Profile.id == id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile
