from sqlalchemy.orm import Session

from database import  *
from models import *
from schemas import  *
from sqlalchemy import func , extract
from main import  *
#........................INCOME func....................................................



def income_expense_summary(db : Session , user : User ):

    total_income = db.query(Income).filter(Income.user_id == user.id).with_entities(func.sum(Income.amount)).scalar() or 0
    total_expense = db.query(Expense).filter(Expense.user_id == user.id).with_entities(func.sum(Expense.amount)).scalar() or 0

    return {
        "total income":total_income,
        "total_expense":total_expense,
        "balance":total_income-total_expense
    }


#........................BUDGET func....................................................

def get_budget_utilization(db : Session, user : User):

    budget = db.query(Budget).filter(Budget.user_id == user.id).all()
    result=[]
    for b in budget:

        start = b.start_date
        end= b.end_date or datetime.now(timezone.utc)

        expense_query = db.query(func.sum(Expense.amount)).filter(
            Expense.user_id == user.id ,
            Expense.date >= start,
            Expense.date <= end

        )





        if b.category_id:
            expense_query = expense_query.filter(Expense.category == b.category_id)


            spent = expense_query.scalar() or 0

            result.append({
                "budget_id": b.id,
                "category_id": b.category_id,
                "amount_allocated": b.amount,
                "amount_spent": spent,
                "remaining": b.amount - spent,
                "frequency": b.frequency,
                "start_date": b.start_date,
                "end_date": b.end_date
            })

    return result



#........................fINANCIAL REPORTS func....................................................

def monthly_financial_report(year : int , month : int , user : User , db : Session):
    income = db.query(func.sum(Income.amount)).filter(
        Income.user_id == user.id,
        extract('year', Income.date) == year,
        extract('month', Income.date) == month
    ).scalar() or 0


    expense = db.query(func.sum(Expense.amount)).filter(
        Expense.user_id == user.id ,
        extract('year',Expense.date) == year,
        extract('month',Expense.date) == month
    ).scalar() or 0

    return {
        "month": f"{year}-{month:02d}",
        "income":income,
        "expense":expense,
        "savings":income - expense
    }



def weekly_financial_report(year : int , week : int , user : User , db : Session):

    income = db.query(func.sum(Income.amount)).filter(
        Income.user_id == user.id,
        extract("year",Income.date) == year,
        extract("week",Income.date) == week

        ).scalar() or 0


    expense = db.query(func.sum(Expense.amount)).filter(
        Expense.user_id == user.id,
        extract("year",Expense.date) == year,
        extract("week",Expense.date) == week
    ).scalar() or 0

    return {
        "year":year,
        "week":week,
        "income": income,
        "expense":expense,
        "savings":income-expense

    }

def get_category_analysis(db: Session, user_id: int, start_date: date, end_date: date):
    total_spent = db.query(func.sum(Expense.amount)).filter(
        Expense.user_id == user_id,
        Expense.date >= start_date,
        Expense.date <= end_date
    ).scalar() or 0

    category_data = db.query(
        Expense.category,
        func.sum(Expense.amount).label('total')
    ).filter(
        Expense.user_id == user_id,
        Expense.date >= start_date,
        Expense.date <= end_date
    ).group_by(Expense.category).all()

    return [
        {
            "category_id": cat_id,
            "amount": total,
            "percentage": round((total / total_spent) * 100, 2) if total_spent else 0
        }
        for cat_id, total in category_data
    ]

def get_averages(db: Session, user_id: int, start_date: date, end_date: date):
    total_days = (end_date - start_date).days or 1

    total_expense = db.query(func.sum(Expense.amount)).filter(
        Expense.user_id == user_id,
        Expense.date >= start_date,
        Expense.date <= end_date
    ).scalar() or 0

    daily_avg = total_expense / total_days
    weekly_avg = daily_avg * 7
    monthly_avg = daily_avg * 30

    return {
        "daily_average": round(daily_avg, 2),
        "weekly_average": round(weekly_avg, 2),
        "monthly_average": round(monthly_avg, 2)
    }

def get_top_spent_categories(db: Session, user_id: int, limit: int = 5):
    results = db.query(
        Expense.category,
        func.sum(Expense.amount).label("total")
    ).filter(
        Expense.user_id == user_id
    ).group_by(Expense.category).order_by(func.sum(Expense.amount).desc()).limit(limit).all()

    return [
        {"category_id": cat_id, "amount": total}
        for cat_id, total in results
    ]





def filter_expenses(
    db: Session,
    user_id: int,
    desc: Optional[str] = None,
    category_ids: Optional[List[int]] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    min_amount: Optional[float] = None,
    max_amount: Optional[float] = None,
    payment_methods: Optional[List[PaymentStatus]] = None
):
    query = db.query(Expense).filter(Expense.user_id == user_id)

    if desc:
        query = query.filter(Expense.desc.ilike(f"%{desc}%"))

    if category_ids:
        query = query.filter(Expense.category.in_(category_ids))

    if start_date:
        query = query.filter(Expense.date >= start_date)

    if end_date:
        query = query.filter(Expense.date <= end_date)

    if min_amount is not None:
        query = query.filter(Expense.amount >= min_amount)

    if max_amount is not None:
        query = query.filter(Expense.amount <= max_amount)

    if payment_methods:
        query = query.filter(Expense.payment_method.in_(payment_methods))

    return query.order_by(Expense.date.desc()).all()








