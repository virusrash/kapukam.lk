from pydantic import BaseModel, EmailStr
from typing import Optional, Literal

Role = Literal["user", "kapukam", "admin"]

class UserCreate(BaseModel):
    full_name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    password: str
    role: Role = "user"

class UserLogin(BaseModel):
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    password: str

class RegisterRequest(BaseModel):
    full_name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    password: str
    
    gender: str
    dob: str
    district: Optional[str] = None
    religion: Optional[str] = None
    caste: Optional[str] = None
    city: Optional[str] = None
    education: Optional[str] = None
    profession: Optional[str] = None
    height: Optional[str] = None
    about: Optional[str] = None
    photo: Optional[str] = None

class UserOut(BaseModel):
    id: int
    role: Role
    full_name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    is_verified: bool

    class Config:
        from_attributes = True

class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"

class ProfileCreate(BaseModel):
    gender: str
    dob: str
    district: Optional[str] = None
    religion: Optional[str] = None
    caste: Optional[str] = None
    language: Optional[str] = None
    city: Optional[str] = None
    education: Optional[str] = None
    profession: Optional[str] = None
    height: Optional[str] = None
    photo: Optional[str] = None
    horoscope_photo_1: Optional[str] = None
    horoscope_photo_2: Optional[str] = None
    about: Optional[str] = None

    show_photos: bool = True
    show_district: bool = True

class ProfileOut(BaseModel):
    id: int
    user_id: int
    gender: str
    dob: str
    district: Optional[str] = None
    religion: Optional[str] = None
    caste: Optional[str] = None
    language: Optional[str] = None
    city: Optional[str] = None
    education: Optional[str] = None
    profession: Optional[str] = None
    height: Optional[str] = None
    photo: Optional[str] = None
    horoscope_photo_1: Optional[str] = None
    horoscope_photo_2: Optional[str] = None
    about: Optional[str] = None
    show_photos: bool
    show_district: bool
    user: Optional[UserOut] = None

    class Config:
        from_attributes = True

class PublicProfileOut(BaseModel):
    id: int
    gender: str
    district: Optional[str] = None
    religion: Optional[str] = None
    language: Optional[str] = None
    about: Optional[str] = None
    photo: Optional[str] = None
    horoscope_photo_1: Optional[str] = None
    horoscope_photo_2: Optional[str] = None

class MatchResponse(BaseModel):
    percentage: int
    analysis: str

class InterestCreate(BaseModel):
    to_user_id: int

class InterestOut(BaseModel):
    id: int
    from_user_id: int
    to_user_id: int
    status: str

    class Config:
        from_attributes = True
