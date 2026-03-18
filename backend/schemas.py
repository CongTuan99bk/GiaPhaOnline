from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class OrmBase(BaseModel):
    class Config:
        orm_mode = True

# Auth
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    username: str
    full_name: Optional[str] = None

class UserCreate(BaseModel):
    username: str
    password: str
    email: Optional[str] = None
    full_name: Optional[str] = None

class UserOut(OrmBase):
    id: int
    username: str
    email: Optional[str] = None
    full_name: Optional[str] = None
    role: str
    is_active: bool
    created_at: Optional[datetime] = None
    avatar: Optional[str] = None

class UserUpdate(BaseModel):
    email: Optional[str] = None
    full_name: Optional[str] = None
    is_active: Optional[bool] = None
    role: Optional[str] = None

# Member
class MemberBase(BaseModel):
    full_name: str
    birth_name: Optional[str] = None
    gender: Optional[str] = "male"
    status: Optional[str] = "alive"
    birth_date: Optional[str] = None
    death_date: Optional[str] = None
    birth_place: Optional[str] = None
    death_place: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    occupation: Optional[str] = None
    generation: Optional[int] = 1
    biography: Optional[str] = None
    father_id: Optional[int] = None
    mother_id: Optional[int] = None
    spouse_id: Optional[int] = None
    grave_address: Optional[str] = None
    grave_lat: Optional[float] = None
    grave_lng: Optional[float] = None

class MemberCreate(MemberBase):
    pass

class MemberUpdate(MemberBase):
    full_name: Optional[str] = None

class MemberOut(OrmBase):
    id: int
    full_name: str
    birth_name: Optional[str] = None
    gender: Optional[str] = None
    status: Optional[str] = None
    birth_date: Optional[str] = None
    death_date: Optional[str] = None
    birth_place: Optional[str] = None
    death_place: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    occupation: Optional[str] = None
    generation: Optional[int] = None
    biography: Optional[str] = None
    father_id: Optional[int] = None
    mother_id: Optional[int] = None
    spouse_id: Optional[int] = None
    grave_address: Optional[str] = None
    grave_lat: Optional[float] = None
    grave_lng: Optional[float] = None
    avatar: Optional[str] = None
    is_approved: Optional[bool] = None
    created_at: Optional[datetime] = None

# News
class NewsCreate(BaseModel):
    title: str
    content: str
    summary: Optional[str] = None
    category: Optional[str] = "general"
    is_published: Optional[bool] = True

class NewsUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    summary: Optional[str] = None
    category: Optional[str] = None
    is_published: Optional[bool] = None

class NewsOut(OrmBase):
    id: int
    title: str
    slug: str
    content: str
    summary: Optional[str] = None
    thumbnail: Optional[str] = None
    category: str
    is_published: bool
    view_count: int
    created_at: Optional[datetime] = None
    author_id: int

# Event
class EventCreate(BaseModel):
    title: str
    description: Optional[str] = None
    event_type: Optional[str] = "other"
    event_date: str
    lunar_date: Optional[str] = None
    location: Optional[str] = None
    member_id: Optional[int] = None
    is_recurring: Optional[bool] = True

class EventOut(OrmBase):
    id: int
    title: str
    description: Optional[str] = None
    event_type: str
    event_date: str
    lunar_date: Optional[str] = None
    location: Optional[str] = None
    member_id: Optional[int] = None
    is_recurring: bool
    created_at: Optional[datetime] = None

# Donation
class DonationCreate(BaseModel):
    donor_name: str
    member_id: Optional[int] = None
    amount: float
    purpose: Optional[str] = None
    note: Optional[str] = None
    donation_date: str

class DonationOut(OrmBase):
    id: int
    donor_name: str
    member_id: Optional[int] = None
    amount: float
    purpose: Optional[str] = None
    note: Optional[str] = None
    donation_date: str
    is_verified: bool
    created_at: Optional[datetime] = None

# Settings
class SettingUpdate(BaseModel):
    key: str
    value: str
