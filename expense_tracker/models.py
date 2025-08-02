from database import Base
from sqlalchemy import Integer , Column , String , ForeignKey , Float , DateTime , Enum
import enum


class PaymentMethod(str , enum.Enum):
    CASH = "cash"
    CREDIT_CARD = "Credit Card"
    DEBIT_CARD = "Debit Card"
    DIGITAL_WALLET = "Digital Wallet"
    BANK_TRANSFER = "Bank Transfer"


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
    amount = Column(Float , nullable=False)
    desc = Column(Float  , nullable=True)
    category = Column(Integer , ForeignKey("category.id"))
    date = Column(DateTime)
    payment_method = Column(Enum(PaymentMethod),nullable=False)
    trash = Column(Integer , default="1")
    



