
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    role = Column(String, default="user")
    full_name = Column(String)
    email = Column(String, unique=True, index=True)
    phone = Column(String, nullable=True)
    password_hash = Column(String)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Subscription fields
    plan_type = Column(String, default="none")  # none, free, basic, standard, premium
    plan_expiry = Column(DateTime, nullable=True)
    views_count = Column(Integer, default=0)
    chats_count = Column(Integer, default=0)
    views_reset_date = Column(DateTime, default=datetime.utcnow)

    profile = relationship("Profile", back_populates="user", uselist=False)

class Profile(Base):
    __tablename__ = "profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    gender = Column(String)
    dob = Column(String)
    district = Column(String)
    religion = Column(String)
    caste = Column(String, nullable=True)
    city = Column(String, nullable=True)
    education = Column(String, nullable=True)
    profession = Column(String, nullable=True)
    height = Column(String, nullable=True)
    language = Column(String, default="Sinhala")
    about = Column(Text)
    show_photos = Column(Boolean, default=True)
    show_district = Column(Boolean, default=True)
    
    # Profile Photo (Base64)
    photo = Column(Text, nullable=True)
    
    # Horoscope Images (Base64 or URL)
    horoscope_photo_1 = Column(Text, nullable=True)
    horoscope_photo_2 = Column(Text, nullable=True)
    horoscope_photo_3 = Column(Text, nullable=True)
    
    user = relationship("User", back_populates="profile")

class Interest(Base):
    __tablename__ = "interests"

    id = Column(Integer, primary_key=True, index=True)
    sender_id = Column(Integer, ForeignKey("users.id"))
    receiver_id = Column(Integer, ForeignKey("users.id"))
    status = Column(String, default="pending")  # pending, accepted, rejected
    created_at = Column(DateTime, default=datetime.utcnow)

    sender = relationship("User", foreign_keys=[sender_id])
    receiver = relationship("User", foreign_keys=[receiver_id])

class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    sender_id = Column(Integer, ForeignKey("users.id"))
    receiver_id = Column(Integer, ForeignKey("users.id"))
    content = Column(Text)
    timestamp = Column(DateTime, default=datetime.utcnow)
    deleted_by_sender = Column(Boolean, default=False)
    deleted_by_receiver = Column(Boolean, default=False)
    is_read = Column(Boolean, default=False)

    sender = relationship("User", foreign_keys=[sender_id])
    receiver = relationship("User", foreign_keys=[receiver_id])

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    reporter_id = Column(Integer, ForeignKey("users.id"))
    reported_user_id = Column(Integer, ForeignKey("users.id"))
    reason = Column(String)  # spam, fake, inappropriate, other
    description = Column(Text, nullable=True)
    status = Column(String, default="pending")  # pending, reviewed, resolved
    created_at = Column(DateTime, default=datetime.utcnow)

    reporter = relationship("User", foreign_keys=[reporter_id])
    reported_user = relationship("User", foreign_keys=[reported_user_id])


class SystemLog(Base):
    __tablename__ = "system_logs"

    id = Column(Integer, primary_key=True, index=True)
    admin_id = Column(Integer, ForeignKey("users.id"))
    action = Column(String)  # BAN_USER, DELETE_USER, RESOLVE_REPORT
    target_id = Column(Integer, nullable=True)
    details = Column(String)
    ip_address = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    admin = relationship("User", foreign_keys=[admin_id])


class ProfileView(Base):
    __tablename__ = "profile_views"

    id = Column(Integer, primary_key=True, index=True)
    viewer_id = Column(Integer, ForeignKey("users.id"))
    viewed_profile_id = Column(Integer, ForeignKey("profiles.id"))
    viewed_at = Column(DateTime, default=datetime.utcnow)

    viewer = relationship("User", foreign_keys=[viewer_id])
    viewed_profile = relationship("Profile", foreign_keys=[viewed_profile_id])
