from pydantic import BaseModel , EmailStr , constr 
from typing import Optional 
from enum import Enum
from datetime import datetime

class PaymentStatus(Enum):
    CASH = "cash"
    CREDIT_CARD = "Credit Card"
    DEBIT_CARD = "Debit Card"
    DIGITAL_WALLET = "Digital Wallet"
    BANK_TRANSFER = "Bank Transfer"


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


class Profile(BaseModel):
    name : Optional[str] = None
    phone : Optional[str] = None


class CategoryIn(BaseModel):
    name : str


class CategoryOut(CategoryIn):
    id : int


class ExpenseIn(BaseModel):
    amount : float
    desc : str
    date : datetime
    category_id : int
    payment_method : PaymentStatus


class ExpenseOut(ExpenseIn):
    id : int

