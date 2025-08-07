from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy.orm import Session
from datetime import date, timedelta
from database import SessionLocal
from models import ExpenseRecurring, Expense

def generate_recurring_expenses():
    db: Session = SessionLocal()
    try:
        today = date.today()
        recurring_items = db.query(ExpenseRecurring).filter(ExpenseRecurring.next_due_date <= today).all()

        for item in recurring_items:
            # Create a new expense
            new_expense = Expense(
                user_id=item.user_id,
                amount=item.amount,
                category=item.category_id,
                payment_method=item.payment_method,
                date=today,
                desc=item.description
            )
            db.add(new_expense)

            # Update the next due date
            if item.frequency == "daily":
                item.next_due_date += timedelta(days=1)
            elif item.frequency == "weekly":
                item.next_due_date += timedelta(weeks=1)
            elif item.frequency == "monthly":
                # Handle monthly date calculation properly
                if item.next_due_date.month == 12:
                    item.next_due_date = item.next_due_date.replace(
                        year=item.next_due_date.year + 1, 
                        month=1
                    )
                else:
                    item.next_due_date = item.next_due_date.replace(
                        month=item.next_due_date.month + 1
                    )

        db.commit()
    except Exception as e:
        db.rollback()
        print(f"Error generating recurring expenses: {e}")
    finally:
        db.close()

scheduler = BackgroundScheduler()
scheduler.add_job(generate_recurring_expenses, 'interval', hours=24)
scheduler.start()
