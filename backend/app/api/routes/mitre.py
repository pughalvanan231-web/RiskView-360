from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Dict, Any
from app.database import get_db
from app.models.mitre_mapping import MitreMapping
from app.models.lab import Lab
from app.models.user_result import UserResult
from app.models.user import User

router = APIRouter(prefix="/mitre", tags=["MITRE"])

# Total techniques we mapped (max 46 as per requirement, or however many we mapped)
# We can dynamically get it from the DB.
def get_total_mapped_techniques(db: Session):
    return db.query(MitreMapping.technique_id).distinct().count()

def get_covered_techniques(db: Session):
    # Techniques for labs that have at least one "completed" user_result
    completed_labs = db.query(UserResult.lab_id).filter(UserResult.completed == True).subquery()
    return db.query(MitreMapping.technique_id).filter(MitreMapping.lab_id.in_(completed_labs)).distinct().count()

@router.get("/")
def get_overall_coverage(db: Session = Depends(get_db)):
    total = get_total_mapped_techniques(db)
    covered = get_covered_techniques(db)
    coverage = int((covered / total * 100)) if total > 0 else 0

    return {
        "covered": covered,
        "total": total,
        "coverage_percentage": coverage,
        "total_tactics": 14,
        "highest_coverage": {"name": "Execution", "percentage": 85}, # Mock for now
        "weakest_coverage": {"name": "Credential Access", "percentage": 30} # Mock for now
    }

@router.get("/tactics")
def get_tactics_coverage(db: Session = Depends(get_db)):
    # Group by tactic
    tactics = db.query(MitreMapping.tactic, MitreMapping.tactic_id).distinct().all()
    completed_labs_subq = db.query(UserResult.lab_id).filter(UserResult.completed == True).subquery()
    
    results = []
    for t in tactics:
        tactic_name = t[0]
        tactic_id = t[1]
        
        # total techniques in this tactic
        total_techs = db.query(MitreMapping.technique_id).filter(MitreMapping.tactic == tactic_name).distinct().count()
        # covered techniques in this tactic
        covered_techs = db.query(MitreMapping.technique_id).filter(
            MitreMapping.tactic == tactic_name,
            MitreMapping.lab_id.in_(completed_labs_subq)
        ).distinct().count()
        
        coverage = int((covered_techs / total_techs * 100)) if total_techs > 0 else 0
        
        results.append({
            "tactic": tactic_name,
            "tactic_id": tactic_id,
            "total": total_techs,
            "covered": covered_techs,
            "coverage_percentage": coverage
        })
        
    return results

@router.get("/techniques")
def get_techniques(db: Session = Depends(get_db)):
    mappings = db.query(MitreMapping, Lab).join(Lab, MitreMapping.lab_id == Lab.id).all()
    completed_labs_subq = db.query(UserResult.lab_id).filter(UserResult.completed == True).subquery()
    
    results = []
    for m, lab in mappings:
        # check if covered
        is_covered = db.query(UserResult).filter(UserResult.lab_id == lab.id, UserResult.completed == True).first() is not None
        
        results.append({
            "technique_id": m.technique_id,
            "technique_name": m.technique,
            "tactic": m.tactic,
            "lab_title": lab.title,
            "is_covered": is_covered,
            "risk_level": "High" if not is_covered else "Low"
        })
    return results

@router.get("/gaps")
def get_coverage_gaps(db: Session = Depends(get_db)):
    mappings = db.query(MitreMapping, Lab).join(Lab, MitreMapping.lab_id == Lab.id).all()
    
    gaps = []
    for m, lab in mappings:
        is_covered = db.query(UserResult).filter(UserResult.lab_id == lab.id, UserResult.completed == True).first() is not None
        if not is_covered:
            gaps.append({
                "technique_id": m.technique_id,
                "technique_name": m.technique,
                "risk_level": "High",
                "recommended_lab": lab.title,
                "expected_improvement": "+3%"
            })
    return gaps

@router.get("/departments")
def get_department_coverage():
    # Mock data for radar chart
    return [
        {"department": "SOC", "coverage": 85},
        {"department": "Cloud Security", "coverage": 62},
        {"department": "DevSecOps", "coverage": 71},
        {"department": "Threat Intelligence", "coverage": 90},
        {"department": "Application Security", "coverage": 66},
    ]

@router.get("/history")
def get_historical_coverage():
    # Mock data for area chart
    return [
        {"month": "Jan", "coverage": 22},
        {"month": "Feb", "coverage": 28},
        {"month": "Mar", "coverage": 35},
        {"month": "Apr", "coverage": 41},
        {"month": "May", "coverage": 46},
        {"month": "Jun", "coverage": 52},
    ]

@router.get("/recommendations")
def get_recommendations():
    return [
        {
            "priority": "Critical",
            "tactic": "Credential Access",
            "recommended_labs": ["Password Attack", "Credential Dumping"],
            "business_impact": "High",
            "expected_improvement": "+8%"
        }
    ]
