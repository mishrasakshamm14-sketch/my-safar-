from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session
from datetime import date
import csv
import io
from app.db.session import get_db
from app.models.wallet import Expense
from app.schemas.all_schemas import ExpenseCreate
from app.api.v1.endpoints.auth import get_current_user
from app.models.user import User

router = APIRouter()

@router.get("/")
def list_expenses(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    expenses = db.query(Expense).filter(Expense.user_id == current_user.id).order_by(Expense.id.desc()).all()
    
    # Calculate category summary
    total_spent = 0.0
    category_totals = {"Fuel": 0.0, "Food": 0.0, "Toll": 0.0, "Stay": 0.0, "Repair": 0.0, "Misc": 0.0}
    for e in expenses:
        total_spent += e.amount
        cat = e.category if e.category in category_totals else "Misc"
        category_totals[cat] += e.amount
        
    return {
        "expenses": expenses,
        "total_spent_inr": round(total_spent, 2),
        "category_breakdown": category_totals
    }

@router.post("/")
def add_expense(exp_in: ExpenseCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    splits = []
    if exp_in.is_group_expense and exp_in.split_with:
        share = round(exp_in.amount / (len(exp_in.split_with) + 1), 2)
        splits.append({"user_name": current_user.full_name, "amount": share, "settled": True})
        for friend in exp_in.split_with:
            splits.append({"user_name": friend, "amount": share, "settled": False})
            
    new_exp = Expense(
        user_id=current_user.id,
        category=exp_in.category,
        amount=exp_in.amount,
        payment_mode=exp_in.payment_mode or "UPI / Cash",
        location_name=exp_in.location_name or "Highway Stop",
        notes=exp_in.notes,
        date_incurred=date.today(),
        is_group_expense=exp_in.is_group_expense,
        split_details=splits
    )
    db.add(new_exp)
    db.commit()
    db.refresh(new_exp)
    return {"message": "Expense recorded in Safar Wallet", "id": new_exp.id}

@router.get("/export-csv")
def export_expenses_csv(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    expenses = db.query(Expense).filter(Expense.user_id == current_user.id).all()
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Date", "Category", "Amount (INR)", "Payment Mode", "Location", "Notes", "Group Expense"])
    for e in expenses:
        writer.writerow([e.id, e.date_incurred, e.category, e.amount, e.payment_mode, e.location_name, e.notes or "", e.is_group_expense])
    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=safar-expenses-{date.today()}.csv"}
    )
