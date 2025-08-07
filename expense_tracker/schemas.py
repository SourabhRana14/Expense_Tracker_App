from optparse import Option

from pydantic import BaseModel , EmailStr , constr
from typing import Optional 
from enum import Enum
from datetime import datetime

class PaymentStatus(str, Enum): 
    CASH = 'cash'
    CREDIT_CARD = 'credit_card'
    DEBIT_CARD = 'debit_card'
    DIGITAL_WALLET = 'digital_wallet'
    BANK_TRANSFER = 'bank_transfer'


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
    amount : Optional[float] = None
    desc : Optional[str] = None
    date : datetime
    category : Optional[int] = None
    payment_method : Optional[PaymentStatus] = None


class ExpenseOut(ExpenseIn):
    id : int



class RecurringExpense(BaseModel):
    amount : Optional[float] = None
    description : Optional[str] = None
    category : Optional[int] = None
    start_date : datetime
    frequency : Optional[str] = None
    payment_method : Optional[PaymentStatus] = None
    next_due_date : datetime




class RecurringExpenseOut(RecurringExpense):
    id : int



class CategoryEnum(str, Enum):
    SALARY = "salary"
    FREELANCE = "freelance"
    INVESTMENT = "Investment"
    BUSINESS = "Business"
    GIFT = "Gift,"
    OTHER = "other"



class IncomeCreate(BaseModel):
    amount : float
    source : str
    date : datetime
    category : CategoryEnum
    frequency : str
    recurring : Optional[bool] = False



class IncomeResponse(IncomeCreate):
    id : int



class FrequencyEnum(str , Enum):

    WEEKLY = "weekly"
    MONTHLY = "monthly"


class BudgetIn(BaseModel):
    amount : float
    frequency : FrequencyEnum
    start_date : datetime
    end_date : Optional[datetime] = None
    category_id : Optional[int] = None


class BudgetOut(BudgetIn):
    id : int





