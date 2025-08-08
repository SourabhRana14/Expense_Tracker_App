

from database import Base
from pydantic import BaseModel
from typing import Type , TypeVar 
from sqlalchemy.orm import Session
from fastapi import Depends
from models import *
from fastapi import HTTPException , status




M = TypeVar("M",bound=Base)
S = TypeVar("S",bound=BaseModel)



def create_instance(payload : S , db : Session , user : User , model : Type[M]) -> M:

    instance = model(**payload.dict(),user_id = user)
    db.add(instance)
    db.commit()
    db.refresh(instance)
    return instance


def get_all_instances(db : Session , user : User , model : Type[M]) -> M:

    instance = db.query(model).filter(model.user_id == user)

    if not instance:
       raise HTTPException(status_code=400 , detail=f"No {model.__name__} found")

    if hasattr(model , "trash"):
       instance = instance.filter(model.trash == False)
    return instance.all()


def update_instance(payload : S ,instance_id : int ,  db : Session , user : User , model : Type[M]) -> M:

    


    instance = db.query(model).filter(model.id == instance_id).first()
    if not instance:
     raise HTTPException(
        status_code=400,
        detail=f"id {instance_id} not found in {model.__name__} table"
    )


    for key , value in payload.dict(exclude_unset=True).items():
        setattr(instance , key , value)

    db.add(instance)
    db.commit()
    db.refresh(instance)
    return instance


def  delete_instance(instance_id : int , db : Session , user : User , model : Type[M]) -> M:
   instance = db.query(model).filter(model.id == instance_id).first()

   if not instance:
       raise HTTPException(status_code=status.HTTP_404_NOT_FOUND)
   instance.trash = True
   db.commit()
   return {"message":"deleted successfully"}






    



