from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    role = Column(String, default="user")  # user | kapukam | admin
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=True)
    phone = Column(String, unique=True, index=True, nullable=True)
    password_hash = Column(String, nullable=False)

    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    profile = relationship("Profile", back_populates="user", uselist=False)

class Profile(Base):
    __tablename__ = "profiles"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)

    gender = Column(String, nullable=False)
    dob = Column(String, nullable=False)
    district = Column(String, nullable=True)
    religion = Column(String, nullable=True)
    caste = Column(String, nullable=True)
    language = Column(String, nullable=True)
    city = Column(String, nullable=True)
    education = Column(String, nullable=True)
    profession = Column(String, nullable=True)
    height = Column(String, nullable=True)
    photo = Column(String, nullable=True)  # URL or base64
    horoscope_photo_1 = Column(String, nullable=True)
    horoscope_photo_2 = Column(String, nullable=True)
    about = Column(Text, nullable=True)

    show_photos = Column(Boolean, default=True)
    show_district = Column(Boolean, default=True)

    user = relationship("User", back_populates="profile")

class Interest(Base):
    __tablename__ = "interests"
    id = Column(Integer, primary_key=True, index=True)
    from_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    to_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(String, default="pending")  # pending/accepted/rejected
    created_at = Column(DateTime, default=datetime.utcnow)
