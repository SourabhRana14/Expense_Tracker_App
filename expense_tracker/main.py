from database import  *
from models import *
from fastapi import FastAPI
from auth import *
from schemas import *
from operations import *
from typing import List



Base.metadata.create_all(bind=engine)


api = FastAPI()
api.include_router(router)



@api.post("/category",response_model=CategoryOut)
async def create_category(category_body : CategoryIn , db : Session = Depends(get_db),user : User = Depends(get_current_user)): 
    return create_instance(category_body , db , user.id  , Category)


@api.get("/category",response_model=List[CategoryOut])
async def get_all_categories(db:Session = Depends(get_db),user : User = Depends(get_current_user)):
    return get_all_instances(db , user , Category)



# @api.post("/expense",response_model=ExpenseIn)
# async def create_expense(expense_body : int)