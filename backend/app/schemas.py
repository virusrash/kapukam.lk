from datetime import datetime
from pydantic import BaseModel

class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    full_name: str
    email: str
    phone: str
    password: str
    gender: str
    dob: str
    district: str
    religion: str
    caste: str | None = None
    city: str | None = None
    education: str | None = None
    profession: str | None = None
    height: str | None = None
    about: str | None = None

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    user_id: int

class UserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    plan_type: str | None = None
    
    class Config:
        from_attributes = True

class ProfileBase(BaseModel):
    gender: str | None = None
    dob: str | None = None
    district: str | None = None
    religion: str | None = None
    caste: str | None = None
    city: str | None = None
    education: str | None = None
    profession: str | None = None
    height: str | None = None
    about: str | None = None
    photo: str | None = None
    horoscope_photo_1: str | None = None
    horoscope_photo_2: str | None = None
    horoscope_photo_3: str | None = None

class ProfileUpdate(ProfileBase):
    pass

class ProfileResponse(ProfileBase):
    id: int
    user_id: int
    user: UserResponse | None = None
    
    class Config:
        from_attributes = True

class MessageResponse(BaseModel):
    id: int
    sender_id: int
    receiver_id: int
    content: str
    timestamp: datetime
    is_read: bool

    class Config:
        from_attributes = True

# Subscription Schemas
class SubscriptionPlan(BaseModel):
    name: str
    display_name: str
    price: int
    view_limit: int | None  # None means unlimited
    chat_limit: int | None  # None means unlimited
    features: list[str]

class UserSubscription(BaseModel):
    plan_type: str
    plan_expiry: datetime | None
    views_count: int
    chats_count: int
    views_reset_date: datetime
    view_limit: int | None
    chat_limit: int | None

class UpgradeRequest(BaseModel):
    plan_type: str

class UsageStats(BaseModel):
    plan_type: str
    views_used: int
    views_limit: int | None
    chats_used: int
    chats_limit: int | None
    can_view_more: bool
    can_chat_more: bool

# Match/Interest Schemas
class InterestCreate(BaseModel):
    to_user_id: int

class InterestOut(BaseModel):
    id: int
    from_user_id: int
    to_user_id: int
    status: str
    
    class Config:
        from_attributes = True

class MatchResponse(BaseModel):
    percentage: int
    analysis: str

