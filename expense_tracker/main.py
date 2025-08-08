from database import  *
from models import *
from fastapi import FastAPI , HTTPException, Query
from auth import *
from schemas import *
from operations import *
from typing import List
from datetime import timezone , date
from financial_reports import  *
import scheduler
from fastapi.middleware.cors import CORSMiddleware




Base.metadata.create_all(bind=engine)


api = FastAPI()
api.include_router(router)

# CORS middleware
api.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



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


@api.get("/income_expense_summary",tags = ["Income Management"])
def user_income_expense_summary(db : Session = Depends(get_db) , user : User = Depends(get_current_user)):

    return income_expense_summary(db , user)



#........................Budget Management ENDPOINTS....................................................


@api.post("/budget",response_model=BudgetOut , tags = ["Budget Management"])
async def create_budget(budget_body : BudgetIn , db : Session = Depends(get_db), user : User = Depends(get_current_user)):
    return create_instance(budget_body ,db , user.id , Budget )


@api.get("/budget",response_model=List[BudgetOut], tags = ["Budget Management"])
async def get_user_budget(db : Session = Depends(get_db), user : User = Depends(get_current_user)):
    return get_all_instances(db , user.id ,Budget)




@api.get("/budget/utilization", tags = ["Budget Management"])
def get_user_budget_utilization(db : Session = Depends(get_db), user : User = Depends(get_current_user)):

    return get_budget_utilization(db , user )


@api.get("/budget/history", tags = ["Budget Management"])
def get_budget_history(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    today = datetime.now(timezone.utc)
    return db.query(Budget).filter(Budget.user_id == user.id , Budget.end_date != None , Budget.end_date <= today).all()






#........................Financial Reports & Analysis ENDPOINTS....................................................

@api.get("/reports/monthly",tags=["Financial Reports"])
def get_monthly_report(year : int , month : int , db : Session = Depends(get_db),user:User = Depends(get_current_user)):
    return monthly_financial_report(year , month , user , db)


@api.get("/reports/weekly",tags=["Financial Reports"])
def get_user_weekly_report(year : int  , week : int , user : User = Depends(get_current_user), db : Session = Depends(get_db)):
    return weekly_financial_report(year , week , user , db )

@api.get("/reports/categories", tags=["Financial Reports"])
def category_analysis(start_date: date, end_date: date, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return get_category_analysis(db, user.id, start_date, end_date)


@api.get("/reports/averages", tags=["Financial Reports"])
def average_report(start_date: date, end_date: date, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return get_averages(db, user.id, start_date, end_date)


@api.get("/reports/top-categories", tags=["Financial Reports"])
def top_categories(limit: int = 5, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return get_top_spent_categories(db, user.id, limit)


@api.get("/expenses/search", tags=["Search & Filtering"])
def search_expenses(
    desc: Optional[str] = None,
    category_ids: Optional[List[int]] = Query(default=None),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    min_amount: Optional[float] = None,
    max_amount: Optional[float] = None,
    payment_methods: Optional[List[PaymentStatus]] = Query(default=None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    return filter_expenses(
        db=db,
        user_id=user.id,
        desc=desc,
        category_ids=category_ids,
        start_date=start_date,
        end_date=end_date,
        min_amount=min_amount,
        max_amount=max_amount,
        payment_methods=payment_methods
    )












