from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import date
from app.db.session import get_db
from app.models.passport import PassportRecord, AdventureJournal, RoadStory
from app.schemas.all_schemas import JournalCreate
from app.api.v1.endpoints.auth import get_current_user
from app.models.user import User

router = APIRouter()

@router.get("/passport")
def get_user_passport(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    stamps = db.query(PassportRecord).filter(PassportRecord.user_id == current_user.id).all()
    total_km = sum(s.distance_logged_km for s in stamps)
    states = list(set(s.state for s in stamps))
    return {
        "stamps": stamps,
        "total_stamps": len(stamps),
        "total_logged_km": total_km,
        "states_explored": states,
        "travel_rank": "Sahyadri & Satpura Explorer" if len(stamps) >= 2 else "Highway Voyager"
    }

@router.get("/journals")
def list_journals(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(AdventureJournal).filter(AdventureJournal.user_id == current_user.id).order_by(AdventureJournal.id.desc()).all()

@router.post("/journals")
def create_journal(j_in: JournalCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    new_j = AdventureJournal(
        user_id=current_user.id,
        title=j_in.title,
        route_summary=j_in.route_summary,
        entry_date=date.today(),
        notes=j_in.notes,
        favorite_moment=j_in.favorite_moment,
        lessons_learned=j_in.lessons_learned,
        total_km=j_in.total_km or 0.0,
        actual_expense_inr=j_in.actual_expense_inr or 0.0,
        is_public=j_in.is_public or False,
        photos=["https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80"]
    )
    db.add(new_j)
    db.commit()
    db.refresh(new_j)
    return {"message": "Adventure journal saved to Safar memories", "id": new_j.id}

@router.get("/stories")
def list_road_stories(db: Session = Depends(get_db)):
    return db.query(RoadStory).filter(RoadStory.is_featured == True).all()
