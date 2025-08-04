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

@api.post("/category",response_model=CategoryOut,tags=["Expense Management"])
async def create_category(category_body : CategoryIn , db : Session = Depends(get_db),user : User = Depends(get_current_user)): 
    return create_instance(category_body , db , user.id  , Category)


@api.get("/category",response_model=List[CategoryOut],tags=["Expense Management"])
async def get_all_categories(db:Session = Depends(get_db),user : User = Depends(get_current_user)):
    return get_all_instances(db , user.id , Category)


#........................EXPENSE ENDPOINTS....................................................


@api.post("/expense",response_model=ExpenseOut,tags=["Expense Management"])
async def create_expense(expense_body : ExpenseIn , db : Session = Depends(get_db) , user : User = Depends(get_current_user)):
    return create_instance(expense_body , db , user.id , Expense )


@api.get("/expense",response_model=List[ExpenseOut],tags=["Expense Management"])
async def get_expenses(db:Session = Depends(get_db),user : User = Depends(get_current_user)):
    return get_all_instances(db , user.id , Expense)


@api.patch("/update_expense/{expense_id}",response_model=ExpenseOut,tags=["Expense Management"])
async def update_exoense(expense_body : ExpenseIn , expense_id : int , db : Session = Depends(get_db),user : User = Depends(get_current_user)):
    return update_instance(expense_body , expense_id , db , user.id , Expense)



@api.delete("/expense/{expense_id}",tags=["Expense Management"])
async def delete_expense(expense_id : int , db : Session = Depends(get_db), user : User = Depends(get_current_user)):
    return delete_instance(expense_id , db , user ,Expense)




#........................RECURRING EXPENSE ENDPOINTS....................................................


@api.post("/recurring_expense",response_model=RecurringExpenseOut,tags=["Expense Management"])
async def create_recurring_expense(recurring_body : RecurringExpense, db : Session = Depends(get_db),user : User = Depends(get_current_user)):
    return create_instance(recurring_body , db , user.id, ExpenseRecurring)


@api.get("/recurring_expense",response_model=List[RecurringExpenseOut],tags=["Expense Management"])
async def list_recurring_expense(db : Session = Depends(get_db), user : User = Depends(get_current_user)):
    return get_all_instances(db , user.id , ExpenseRecurring)


@api.delete("/recurring_expense/{recurring_id}",tags=["Expense Management"])
async def delete_recurring_expense(recurring_id : int , db : Session = Depends(get_db),user : User = Depends(get_current_user)):
    return delete_instance(recurring_id , db , user, ExpenseRecurring)





#........................INCOME ENDPOINTS....................................................


@api.post("/income",response_model=IncomeResponse,tags = ["Income Management"])
async def create_user_income(income_body :IncomeCreate , db : Session = Depends(get_db) , user : User = Depends(get_current_user)):
    return create_instance(income_body , db , user.id , Income)



@api.get("/income",response_model=List[IncomeResponse],tags = ["Income Management"])
async def get_user_income(db : Session = Depends(get_db), user : User = Depends(get_current_user)):
    return get_all_instances(db  , user.id , Income)


@api.get("/income_expense_summary")
async def income_expense_summary(db : Session = Depends(get_db) , user : User = Depends(get_current_user)):

    total_income = db.query(Income).filter(Income.user_id == user.id).with_entities(func.sum(Income.amount)).scalar() or 0
    total_expense = db.query(Expense).filter(Expense.user_id == user.id).with_entities(func.sum(Expense.amount)).scalar() or 0

    return {
        "total income":total_income,
        "total_expense":total_expense,
        "balance":total_income-total_expense
    }





