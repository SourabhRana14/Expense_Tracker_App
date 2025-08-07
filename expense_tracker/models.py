from gi.overrides.Gtk import TreeViewColumn

from database import Base
from sqlalchemy import Integer, Column, String, ForeignKey, Float, DateTime, Enum, Boolean, func, false
import enum
from sqlalchemy import Enum as SQLEnum

class PaymentMethod(str, enum.Enum):
    CASH = "cash"
    CREDIT_CARD = "credit_card"
    DEBIT_CARD = "debit_card"
    DIGITAL_WALLET = "digital_wallet"
    BANK_TRANSFER = "bank_transfer"


class User(Base):

    __tablename__ = "users"
    id = Column(Integer,primary_key=True,index=True)
    email = Column(String,unique=True,nullable=False)
    password = Column(String,nullable=False)
    name = Column(String,nullable=False)
    phone = Column(String,nullable=False)
    currency = Column(String,default='INR')
    timezone = Column(String,default='Asia/Kolkata')



class Category(Base):

    __tablename__ = "category"
    id = Column(Integer , primary_key=True , index=True)
    name = Column(String , nullable=False)
    user_id = Column(Integer , ForeignKey("users.id"))



class Expense(Base):

    __tablename__ = "expenses"
    id = Column(Integer , primary_key=True , index=True)
    user_id = Column(Integer , ForeignKey("users.id"))
    amount = Column(Float , nullable=False)
    desc = Column(String  , nullable=True)
    category = Column(Integer , ForeignKey("category.id"))
    recurring_id = Column(Integer , ForeignKey("recurring_expenses.id"))
    date = Column(DateTime)
    payment_method = Column(SQLEnum(PaymentMethod, name="paymentmethod"), nullable=False)
    trash = Column(Boolean, default=False)



class ExpenseRecurring(Base):

    __tablename__ = "recurring_expenses"

    id = Column(Integer , primary_key=True , index=True)
    user_id = Column(Integer , ForeignKey("users.id"))
    amount = Column(Float , nullable=False)
    description = Column(String, nullable=True)
    category = Column(Integer, ForeignKey("category.id"))
    start_date = Column(DateTime)
    frequency = Column(String , nullable=False)
    payment_method = Column(SQLEnum(PaymentMethod, name="paymentmethod"), nullable=False)
    trash = Column(Boolean, default=False)
    next_due_date = Column(DateTime, nullable=False)
    created_at = Column(DateTime , default=func.now())
    updated_at = Column(DateTime , default = func.now() , onupdate=func.now())





class CategoryEnum(str , enum.Enum):

    SALARY = "salary"
    FREELANCE = "freelance"
    INVESTMENT = "Investment"
    BUSINESS="Business"
    GIFT = "Gift,"
    OTHER = "other"



class Income(Base):


    __tablename__ = "income"

    id = Column(Integer , primary_key=True,index=True)
    user_id = Column(Integer , ForeignKey("users.id"))
    amount = Column(Float ,nullable=False)
    source = Column(String , nullable=False)
    date = Column(DateTime)
    category =  Column(Enum(CategoryEnum),nullable=False)
    recurring = Column(Boolean,default=False)
    frequency = Column(String , nullable=False)
    created_at = Column(DateTime , default=func.now())


class FrequencyEnum(str , enum.Enum):

    WEEKLY = "weekly"
    MONTHLY = "monthly"



class Budget(Base):

    __tablename__ = "budget"

    id = Column(Integer , primary_key= True)
    user_id = Column(Integer , ForeignKey("users.id"))
    category_id = Column(Integer ,ForeignKey("category.id"), nullable=True)
    amount = Column(Float , nullable=False)
    frequency = Column(Enum(FrequencyEnum),nullable=False)
    start_date = Column(DateTime , nullable=False)
    end_date = Column(DateTime , nullable=True)
    created_at = Column(DateTime , default=func.now())
    updated_at = Column(DateTime , default=func.now(),onupdate=func.now())








    



