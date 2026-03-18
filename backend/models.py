from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Float, ForeignKey, Enum, func
from sqlalchemy.orm import relationship, Mapped, mapped_column
from sqlalchemy.ext.declarative import declarative_base
from backend.database import Base
import enum
from datetime import datetime
from typing import Optional, List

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
    __allow_unmapped__ = True
    id: int = Column(Integer, primary_key=True, index=True)
    username: str = Column(String(50), unique=True, index=True)
    email: Optional[str] = Column(String(100), unique=True, index=True, nullable=True)
    hashed_password: str = Column(String(200))
    full_name: Optional[str] = Column(String(100), nullable=True)
    role: str = Column(String(10), default="user")
    is_active: bool = Column(Boolean, default=True)
    created_at: datetime = Column(DateTime, server_default=func.now())
    avatar: Optional[str] = Column(String(200), nullable=True)

class Member(Base):
    __tablename__ = "members"
    __allow_unmapped__ = True
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    full_name: Mapped[str] = mapped_column(String(100))
    birth_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    gender: Mapped[str] = mapped_column(String(10), default="male")
    status: Mapped[str] = mapped_column(String(20), default="alive")
    birth_date: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    death_date: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    birth_place: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    death_place: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    address: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    phone: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    email: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    occupation: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    generation: Mapped[int] = mapped_column(Integer, default=1)
    biography: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    avatar: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    father_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("members.id"), nullable=True)
    mother_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("members.id"), nullable=True)
    spouse_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("members.id"), nullable=True)
    grave_address: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    grave_lat: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    grave_lng: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    is_approved: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, onupdate=func.now())

    father: Mapped[Optional['Member']] = relationship("Member", foreign_keys=[father_id], remote_side=[id], backref="children_father")
    mother: Mapped[Optional['Member']] = relationship("Member", foreign_keys=[mother_id], remote_side=[id], backref="children_mother")
    spouse: Mapped[Optional['Member']] = relationship("Member", foreign_keys=[spouse_id], remote_side=[id])

class News(Base):
    __tablename__ = "news"
    __allow_unmapped__ = True
    id: int = Column(Integer, primary_key=True, index=True)
    title: str = Column(String(300), nullable=False)
    slug: str = Column(String(300), unique=True, index=True)
    content: str = Column(Text, nullable=False)
    summary: Optional[str] = Column(Text, nullable=True)
    thumbnail: Optional[str] = Column(String(200), nullable=True)
    category: str = Column(String(50), default="general")
    is_published: bool = Column(Boolean, default=True)
    view_count: int = Column(Integer, default=0)
    author_id: int = Column(Integer, ForeignKey("users.id"))
    created_at: datetime = Column(DateTime, server_default=func.now())
    updated_at: datetime = Column(DateTime, onupdate=func.now())
    author: Optional['User'] = relationship("User")

class Event(Base):
    __tablename__ = "events"
    __allow_unmapped__ = True
    id: int = Column(Integer, primary_key=True, index=True)
    title: str = Column(String(200), nullable=False)
    description: Optional[str] = Column(Text, nullable=True)
    event_type: str = Column(String(30), default="other")
    event_date: str = Column(String(20), nullable=False)
    lunar_date: Optional[str] = Column(String(20), nullable=True)
    location: Optional[str] = Column(String(300), nullable=True)
    member_id: Optional[int] = Column(Integer, ForeignKey("members.id"), nullable=True)
    is_recurring: bool = Column(Boolean, default=True)
    created_at: datetime = Column(DateTime, server_default=func.now())
    member: Optional['Member'] = relationship("Member")

class Donation(Base):
    __tablename__ = "donations"
    __allow_unmapped__ = True
    id: int = Column(Integer, primary_key=True, index=True)
    donor_name: str = Column(String(100), nullable=False)
    member_id: Optional[int] = Column(Integer, ForeignKey("members.id"), nullable=True)
    amount: float = Column(Float, nullable=False)
    purpose: Optional[str] = Column(String(300), nullable=True)
    note: Optional[str] = Column(Text, nullable=True)
    donation_date: str = Column(String(20), nullable=False)
    is_verified: bool = Column(Boolean, default=False)
    created_at: datetime = Column(DateTime, server_default=func.now())
    member: Optional['Member'] = relationship("Member")

class SiteSettings(Base):
    __tablename__ = "site_settings"
    __allow_unmapped__ = True
    id: int = Column(Integer, primary_key=True, index=True)
    key: str = Column(String(100), unique=True, index=True)
    value: Optional[str] = Column(Text, nullable=True)
    label: Optional[str] = Column(String(200), nullable=True)
