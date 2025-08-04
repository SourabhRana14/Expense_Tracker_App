from database import Base
from sqlalchemy import Integer , Column , String , ForeignKey , Float , DateTime , Enum , Boolean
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
    date = Column(DateTime)
    payment_method = Column(SQLEnum(PaymentMethod, name="paymentmethod"), nullable=False)
    trash = Column(Boolean, default=False)
    



