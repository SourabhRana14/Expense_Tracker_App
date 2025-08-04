from database import  *
from models import *
from fastapi import FastAPI , HTTPException
from auth import *
from schemas import *
from operations import *
from typing import List



Base.metadata.create_all(bind=engine)


api = FastAPI()
api.include_router(router)



#........................CATEGORY ENDPOINTS....................................................

@api.post("/category",response_model=CategoryOut)
async def create_category(category_body : CategoryIn , db : Session = Depends(get_db),user : User = Depends(get_current_user)): 
    return create_instance(category_body , db , user.id  , Category)


@api.get("/category",response_model=List[CategoryOut])
async def get_all_categories(db:Session = Depends(get_db),user : User = Depends(get_current_user)):
    return get_all_instances(db , user.id , Category)


#........................EXPENSE ENDPOINTS....................................................


@api.post("/expense",response_model=ExpenseOut)
async def create_expense(expense_body : ExpenseIn , db : Session = Depends(get_db) , user : User = Depends(get_current_user)):
    return create_instance(expense_body , db , user.id , Expense )


@api.get("/expense",response_model=List[ExpenseOut])
async def get_expenses(db:Session = Depends(get_db),user : User = Depends(get_current_user)):
    return get_all_instances(db , user.id , Expense)


@api.patch("/update_expense/{expense_id}",response_model=ExpenseOut)
async def update_exoense(expense_body : ExpenseIn , expense_id : int , db : Session = Depends(get_db),user : User = Depends(get_current_user)):
    return update_instance(expense_body , expense_id , db , user.id , Expense)



@api.delete("/expense/{expense_id}")
async def delete_expense(expense_id : int , db : Session = Depends(get_db), user : User = Depends(get_current_user)):
    return delete_instance(expense_id , db , user ,Expense)
