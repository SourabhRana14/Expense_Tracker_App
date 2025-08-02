from database import Base
from pydantic import BaseModel
from typing import Type , TypeVar 
from sqlalchemy.orm import Session
from fastapi import Depends
from models import *



M = TypeVar("M",bound=Base)
S = TypeVar("S",bound=BaseModel)



def create_instance(payload : S , db : Session , user : int , model : Type[M]) -> M:

    instance = model(**payload.dict(),user_id = user)
    db.add(instance)
    db.commit()
    return instance


def get_all_instances(db : Session , user : int , model : Type[M]) -> M:

    instance = db.query(Category).filter(Category.id == user.id)
    return instance

    



