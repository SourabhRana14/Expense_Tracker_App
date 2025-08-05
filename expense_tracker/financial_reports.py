from database import  *
from models import *
from schemas import  *
from sqlalchemy import func , extract
from main import  *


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

