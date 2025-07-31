from operator import index
from time import timezone

from database import Base
from sqlalchemy import Integer , Column , String

class User(Base):

    __tablename__ = "users"
    id = Column(Integer,primary_key=True,index=True)
    email = Column(String,unique=True,nullable=False)
    password = Column(String,nullable=False)
    name = Column(String,nullable=False)
    phone = Column(String,nullable=False)
    currency = Column(String,default='INR')
    timezone = Column(String,default='Asia/Kolkata')
