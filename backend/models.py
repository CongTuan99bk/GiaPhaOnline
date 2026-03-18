from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Float, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from backend.database import Base
import enum

class GenderEnum(str, enum.Enum):
    male = "male"
    female = "female"
    other = "other"

class StatusEnum(str, enum.Enum):
    alive = "alive"
    deceased = "deceased"
    unknown = "unknown"

class UserRoleEnum(str, enum.Enum):
    admin = "admin"
    user = "user"

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True)
    email = Column(String(100), unique=True, index=True, nullable=True)
    hashed_password = Column(String(200))
    full_name = Column(String(100), nullable=True)
    role = Column(String(10), default="user")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    avatar = Column(String(200), nullable=True)

class Member(Base):
    __tablename__ = "members"
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    birth_name = Column(String(100), nullable=True)
    gender = Column(String(10), default="male")
    status = Column(String(20), default="alive")
    birth_date = Column(String(20), nullable=True)
    death_date = Column(String(20), nullable=True)
    birth_place = Column(String(200), nullable=True)
    death_place = Column(String(200), nullable=True)
    address = Column(String(300), nullable=True)
    phone = Column(String(20), nullable=True)
    email = Column(String(100), nullable=True)
    occupation = Column(String(100), nullable=True)
    generation = Column(Integer, default=1)
    biography = Column(Text, nullable=True)
    avatar = Column(String(200), nullable=True)
    father_id = Column(Integer, ForeignKey("members.id"), nullable=True)
    mother_id = Column(Integer, ForeignKey("members.id"), nullable=True)
    spouse_id = Column(Integer, ForeignKey("members.id"), nullable=True)
    # Grave location
    grave_address = Column(String(300), nullable=True)
    grave_lat = Column(Float, nullable=True)
    grave_lng = Column(Float, nullable=True)
    is_approved = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    father = relationship("Member", foreign_keys=[father_id], remote_side="Member.id", backref="children_father")
    mother = relationship("Member", foreign_keys=[mother_id], remote_side="Member.id", backref="children_mother")
    spouse = relationship("Member", foreign_keys=[spouse_id], remote_side="Member.id")

class News(Base):
    __tablename__ = "news"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(300), nullable=False)
    slug = Column(String(300), unique=True, index=True)
    content = Column(Text, nullable=False)
    summary = Column(Text, nullable=True)
    thumbnail = Column(String(200), nullable=True)
    category = Column(String(50), default="general")
    is_published = Column(Boolean, default=True)
    view_count = Column(Integer, default=0)
    author_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    author = relationship("User")

class Event(Base):
    __tablename__ = "events"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    event_type = Column(String(30), default="other")  # anniversary, birthday, wedding, death_anniversary
    event_date = Column(String(20), nullable=False)
    lunar_date = Column(String(20), nullable=True)
    location = Column(String(300), nullable=True)
    member_id = Column(Integer, ForeignKey("members.id"), nullable=True)
    is_recurring = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    member = relationship("Member")

class Donation(Base):
    __tablename__ = "donations"
    id = Column(Integer, primary_key=True, index=True)
    donor_name = Column(String(100), nullable=False)
    member_id = Column(Integer, ForeignKey("members.id"), nullable=True)
    amount = Column(Float, nullable=False)
    purpose = Column(String(300), nullable=True)
    note = Column(Text, nullable=True)
    donation_date = Column(String(20), nullable=False)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    member = relationship("Member")

class SiteSettings(Base):
    __tablename__ = "site_settings"
    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(100), unique=True, index=True)
    value = Column(Text, nullable=True)
    label = Column(String(200), nullable=True)
