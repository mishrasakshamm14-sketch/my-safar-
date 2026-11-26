from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.doctor import RepairGuide, TroubleshootingSession
from app.services.doctor_engine import analyze_symptom_text, analyze_breakdown_photo
from app.schemas.all_schemas import SymptomQueryRequest, PhotoAnalysisRequest

router = APIRouter()

@router.post("/diagnose")
def diagnose_symptom(req: SymptomQueryRequest, db: Session = Depends(get_db)):
    analysis = analyze_symptom_text(req.query, req.vehicle_category)
    slug = analysis.get("matched_slug")
    guide = db.query(RepairGuide).filter(RepairGuide.slug == slug).first()
    
    # If guide not found in DB, return first guide as baseline
    if not guide:
        guide = db.query(RepairGuide).first()
        
    return {
        "analysis": analysis,
        "guide": guide
    }

@router.get("/guides")
def list_repair_guides(category: str = "All", db: Session = Depends(get_db)):
    query = db.query(RepairGuide)
    if category and category.lower() != "all":
        query = query.filter(RepairGuide.vehicle_category.in_([category, "All"]))
    return query.all()

@router.get("/guides/{slug}")
def get_repair_guide_by_slug(slug: str, db: Session = Depends(get_db)):
    guide = db.query(RepairGuide).filter(RepairGuide.slug == slug).first()
    if not guide:
        raise HTTPException(status_code=404, detail="Repair guide not found in knowledge base")
    return guide

@router.post("/analyze-photo")
def analyze_photo(req: PhotoAnalysisRequest):
    result = analyze_breakdown_photo(req.filename, req.vehicle_category)
    return result
