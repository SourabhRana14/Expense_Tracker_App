from pydantic import BaseModel , EmailStr , constr
from typing import Optional


class UserBase(BaseModel):
    email : EmailStr
    password: constr(min_length=8)
    name : str
    phone : str


class UserResponse(BaseModel):
    id : int
    email: EmailStr
    name: str
    phone: str
    currency : str
    timezone : str

