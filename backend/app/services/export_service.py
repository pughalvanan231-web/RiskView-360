import json
import csv
from io import BytesIO
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models import Organization, OrganizationScore, History, Recommendation
from app.scoring.calculator import calculate_full_posture, calculate_department_scores
from app.scoring.config import ENTERPRISE_TACTICS, NIST_FUNCTIONS


def generate_posture_export(db: Session, org_id: str) -> dict:
    org = db.query(Organization).filter(Organization.id == org_id).first()
    if not org:
        return {"error": "Organization not found"}
    posture = calculate_full_posture(db, org_id)
    departments = calculate_department_scores(db, org_id)
    history = db.query(History).filter(History.organization_id == org_id).order_by(History.date).all()
    history_data = [{"date": h.date.isoformat(), "score": h.overall_score} for h in history]
    recommendations = db.query(Recommendation).filter(Recommendation.organization_id == org_id).order_by(Recommendation.priority.desc()).limit(5).all()
    recs_data = [{"risk_area": r.risk_area, "recommended_lab": r.recommended_lab, "priority": r.priority, "reason": r.reason} for r in recommendations]
    gaps = []
    for tactic in ENTERPRISE_TACTICS:
        cov = posture["attack_coverage"]["by_tactic"].get(tactic["shortname"], 0)
        if cov < 70:
            gaps.append({"tactic": tactic["name"], "tactic_id": tactic["id"], "coverage_pct": cov, "gap_pct": round(100 - cov, 1)})
    gaps.sort(key=lambda x: x["gap_pct"], reverse=True)
    return {
        "schema_version": "1.0", "export_date": datetime.now(timezone.utc).isoformat(),
        "organization": {"id": org.id, "name": org.name, "industry": org.industry, "size": org.size},
        "overall_posture": {"score": posture["overall_score"], "risk_level": posture["risk_level"], "lab_completion_pct": posture["lab_completion"], "average_score": posture["score_average"]},
        "attack_coverage": {"overall_pct": posture["attack_coverage"]["overall"], "covered_techniques": posture["attack_coverage"]["covered_techniques"], "total_techniques": posture["attack_coverage"]["total_techniques"], "by_tactic": posture["attack_coverage"]["by_tactic"]},
        "nist_csf_scores": posture["nist_scores"],
        "coverage_gaps": gaps, "department_scores": departments,
        "historical_trend": history_data, "recommended_learning_paths": recs_data,
    }


def generate_posture_csv(db: Session, org_id: str) -> str:
    export_data = generate_posture_export(db, org_id)
    output = BytesIO()
    writer = csv.writer(output)
    writer.writerow(["RiskView360 - Posture Export"])
    writer.writerow(["Export Date", export_data["export_date"]])
    writer.writerow([])
    writer.writerow(["Organization", export_data["organization"]["name"]])
    writer.writerow(["Industry", export_data["organization"]["industry"]])
    writer.writerow(["Overall Score", export_data["overall_posture"]["score"]])
    writer.writerow(["Risk Level", export_data["overall_posture"]["risk_level"]])
    writer.writerow([])
    writer.writerow(["MITRE ATT&CK Coverage"])
    writer.writerow(["Tactic", "Coverage %"])
    for tactic, cov in export_data["attack_coverage"]["by_tactic"].items():
        writer.writerow([tactic.replace("-", " ").title(), f"{cov}%"])
    writer.writerow([])
    writer.writerow(["NIST CSF Scores"])
    writer.writerow(["Function", "Score"])
    for func, score in export_data["nist_csf_scores"].items():
        writer.writerow([func, f"{score}%"])
    writer.writerow([])
    writer.writerow(["Department Scores"])
    writer.writerow(["Department", "Avg Score", "Completion Rate", "Members"])
    for dept in export_data["department_scores"]:
        writer.writerow([dept["department"], dept["average_score"], f"{dept['completion_rate']}%", dept["user_count"]])
    return output.getvalue().decode("utf-8")


def generate_posture_pdf(db: Session, org_id: str) -> bytes:
    from reportlab.lib.pagesizes import letter
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib.units import inch
    from reportlab.lib.colors import HexColor
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
    export_data = generate_posture_export(db, org_id)
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=0.5*inch, bottomMargin=0.5*inch)
    styles = getSampleStyleSheet()
    elements = []
    title_style = ParagraphStyle("CustomTitle", parent=styles["Title"], fontSize=22, spaceAfter=6)
    subtitle_style = ParagraphStyle("Subtitle", parent=styles["Normal"], fontSize=12, textColor=HexColor("#666666"), spaceAfter=20)
    heading_style = ParagraphStyle("CustomHeading", parent=styles["Heading2"], fontSize=14, spaceBefore=16, spaceAfter=8, textColor=HexColor("#1a1a2e"))
    body_style = ParagraphStyle("CustomBody", parent=styles["Normal"], fontSize=10, spaceAfter=4)
    elements.append(Paragraph("RiskView360 - Executive Security Posture Report", title_style))
    elements.append(Paragraph(f"Generated: {export_data['export_date'][:10]}", subtitle_style))
    elements.append(Spacer(1, 12))
    org = export_data["organization"]
    posture = export_data["overall_posture"]
    elements.append(Paragraph("Organization Summary", heading_style))
    summary_data = [["Organization", org["name"]], ["Industry", org["industry"]], ["Overall Score", f"{posture['score']}/100"], ["Risk Level", posture["risk_level"]], ["Lab Completion", f"{posture['lab_completion_pct']}%"], ["Average Score", f"{posture['average_score']}%"]]
    t = Table(summary_data, colWidths=[2.5*inch, 4*inch])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (0, -1), HexColor("#f0f0f0")), ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"), ("FONTSIZE", (0, 0), (-1, -1), 10), ("BOTTOMPADDING", (0, 0), (-1, -1), 6), ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#cccccc"))]))
    elements.append(t)
    elements.append(Spacer(1, 12))
    attack = export_data["attack_coverage"]
    elements.append(Paragraph("MITRE ATT&CK Coverage", heading_style))
    elements.append(Paragraph(f"Overall Coverage: {attack['overall_pct']}% ({attack['covered_techniques']}/{attack['total_techniques']} techniques)", body_style))
    attack_rows = [["Tactic", "Coverage %"]]
    for tactic_name, cov in attack["by_tactic"].items():
        attack_rows.append([tactic_name.replace("-", " ").title(), f"{cov}%"])
    t2 = Table(attack_rows, colWidths=[3.5*inch, 2*inch])
    t2.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), HexColor("#1a1a2e")), ("TEXTCOLOR", (0, 0), (-1, 0), HexColor("#ffffff")), ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"), ("FONTSIZE", (0, 0), (-1, -1), 9), ("BOTTOMPADDING", (0, 0), (-1, -1), 4), ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#cccccc")), ("ROWBACKGROUNDS", (0, 1), (-1, -1), [HexColor("#ffffff"), HexColor("#f8f8f8")])]))
    elements.append(t2)
    elements.append(Spacer(1, 12))
    nist = export_data["nist_csf_scores"]
    elements.append(Paragraph("NIST CSF Scores", heading_style))
    nist_rows = [["Function", "Score"]]
    for func, score in nist.items():
        nist_rows.append([func, f"{score}%"])
    t3 = Table(nist_rows, colWidths=[3.5*inch, 2*inch])
    t3.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), HexColor("#1a1a2e")), ("TEXTCOLOR", (0, 0), (-1, 0), HexColor("#ffffff")), ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"), ("FONTSIZE", (0, 0), (-1, -1), 9), ("BOTTOMPADDING", (0, 0), (-1, -1), 4), ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#cccccc")), ("ROWBACKGROUNDS", (0, 1), (-1, -1), [HexColor("#ffffff"), HexColor("#f8f8f8")])]))
    elements.append(t3)
    elements.append(PageBreak())
    gaps = export_data["coverage_gaps"]
    if gaps:
        elements.append(Paragraph("Top Coverage Gaps", heading_style))
        gap_rows = [["Tactic", "Gap %"]]
        for g in gaps[:5]:
            gap_rows.append([g["tactic"], f"{g['gap_pct']}%"])
        t4 = Table(gap_rows, colWidths=[3.5*inch, 2*inch])
        t4.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), HexColor("#dc2626")), ("TEXTCOLOR", (0, 0), (-1, 0), HexColor("#ffffff")), ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"), ("FONTSIZE", (0, 0), (-1, -1), 9), ("BOTTOMPADDING", (0, 0), (-1, -1), 4), ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#cccccc"))]))
        elements.append(t4)
        elements.append(Spacer(1, 12))
    recs = export_data["recommended_learning_paths"]
    if recs:
        elements.append(Paragraph("Top 5 Recommended Learning Paths", heading_style))
        for i, rec in enumerate(recs, 1):
            elements.append(Paragraph(f"<b>{i}. {rec['recommended_lab']}</b> (Priority: {rec['priority']})<br/>Risk Area: {rec['risk_area']}<br/><i>{rec['reason']}</i>", body_style))
            elements.append(Spacer(1, 4))
    elements.append(Spacer(1, 24))
    elements.append(Paragraph("Generated by RiskView360 - Enterprise Security Posture Intelligence Platform", ParagraphStyle("Footer", parent=styles["Normal"], fontSize=8, textColor=HexColor("#999999"))))
    doc.build(elements)
    buffer.seek(0)
    return buffer.getvalue()
