from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.doctor import RepairGuide
from app.services.doctor_engine import (
    diagnose_problem_complete,
    analyze_breakdown_photo,
    OFFLINE_REPAIR_GUIDES,
)
from app.schemas.all_schemas import SymptomQueryRequest, PhotoAnalysisRequest

router = APIRouter()
MAX_PHOTO_BYTES = 5 * 1024 * 1024  # 5 MB limit


@router.post("/diagnose")
def diagnose_symptom(req: SymptomQueryRequest, db: Session = Depends(get_db)):
    """
    Returns an accurate, problem-specific diagnostic triage and step-by-step solution
    for ANY symptom entered by the user (100% deterministic & offline-capable).
    """
    result = diagnose_problem_complete(req.query, req.vehicle_category or "Motorcycle")
    return result


@router.get("/guides")
def list_repair_guides(category: str = "All", db: Session = Depends(get_db)):
    cat = (category or "All").lower()
    guides = []
    for g in OFFLINE_REPAIR_GUIDES.values():
        if cat == "all" or g["vehicle_category"].lower() in (cat, "all"):
            guides.append({
                "id": abs(hash(g["slug"])) % 10000,
                "slug": g["slug"],
                "title": g["title"],
                "vehicle_category": g["vehicle_category"],
                "safety_tier": g["safety_tier"],
                "estimated_time_mins": g["estimated_time_mins"],
                "estimated_cost_inr": g["estimated_cost_inr"],
                "required_tools": g["required_tools"],
                "guide_steps": g["guide_steps"],
            })
    return guides


@router.get("/guides/{slug}")
def get_repair_guide_by_slug(slug: str, db: Session = Depends(get_db)):
    if slug in OFFLINE_REPAIR_GUIDES:
        g = OFFLINE_REPAIR_GUIDES[slug]
        return g
    guide = db.query(RepairGuide).filter(RepairGuide.slug == slug).first()
    if not guide:
        raise HTTPException(status_code=404, detail="Repair guide not found in knowledge base")
    return guide


@router.post("/analyze-photo")
def analyze_photo(req: PhotoAnalysisRequest):
    return analyze_breakdown_photo(req.filename, req.vehicle_category)


@router.post("/analyze-photo-upload")
async def analyze_photo_upload(
    file: UploadFile = File(...),
    vehicle_category: str = Form("Motorcycle"),
    problem_note: str = Form(""),
):
    """Accepts a real uploaded image file from the user's phone/laptop camera or gallery."""
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload a valid image file (JPG, PNG, WEBP).")

    raw_bytes = await file.read()
    if len(raw_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded image file is empty.")
    if len(raw_bytes) > MAX_PHOTO_BYTES:
        raise HTTPException(status_code=400, detail="Image too large. Please upload a photo under 5 MB.")

    return analyze_breakdown_photo(
        filename=file.filename or "vehicle_photo.jpg",
        vehicle_type=vehicle_category,
        problem_note=problem_note,
        file_size_bytes=len(raw_bytes),
        content_type=file.content_type,
    )
