import random
import uuid
import numpy as np
from datetime import datetime, timedelta, timezone, date
from sqlalchemy.orm import Session
from app.models import (
    Organization, Department, User, UserRole, EmployeeRole, Lab, LabDifficulty,
    UserResult, MitreMapping, NistMapping, OrganizationScore, History,
)
from app.scoring.config import ENTERPRISE_TACTICS, NIST_FUNCTIONS, NIST_FUNCTION_TO_CATEGORIES, ATTACK_TACTIC_TO_NIST
from app.scoring.calculator import calculate_full_posture

DEPARTMENTS_DATA = [
    {"name": "Security Operations Center", "manager": "Sarah Chen"},
    {"name": "Cloud Security", "manager": "Marcus Johnson"},
    {"name": "Application Security", "manager": "Priya Patel"},
    {"name": "DevSecOps", "manager": "Alex Rivera"},
    {"name": "Threat Intelligence", "manager": "Diana Kim"},
]

EMPLOYEES_DATA = [
    {"name": "James Wilson", "email": "james.wilson@cyberdefense.com", "department": "Security Operations Center", "employee_role": "SOC Analyst", "experience": "Intermediate", "skill_level": 0.72},
    {"name": "Maria Garcia", "email": "maria.garcia@cyberdefense.com", "department": "Cloud Security", "employee_role": "Cloud Security Engineer", "experience": "Advanced", "skill_level": 0.88},
    {"name": "David Kim", "email": "david.kim@cyberdefense.com", "department": "Application Security", "employee_role": "Security Engineer", "experience": "Advanced", "skill_level": 0.85},
    {"name": "Emily Brown", "email": "emily.brown@cyberdefense.com", "department": "DevSecOps", "employee_role": "DevSecOps Engineer", "experience": "Intermediate", "skill_level": 0.68},
    {"name": "Carlos Rodriguez", "email": "carlos.rodriguez@cyberdefense.com", "department": "Threat Intelligence", "employee_role": "Threat Hunter", "experience": "Advanced", "skill_level": 0.91},
    {"name": "Aisha Patel", "email": "aisha.patel@cyberdefense.com", "department": "Security Operations Center", "employee_role": "Incident Responder", "experience": "Beginner", "skill_level": 0.45},
    {"name": "Thomas Anderson", "email": "thomas.anderson@cyberdefense.com", "department": "Cloud Security", "employee_role": "Cloud Security Engineer", "experience": "Beginner", "skill_level": 0.52},
    {"name": "Lisa Wang", "email": "lisa.wang@cyberdefense.com", "department": "Application Security", "employee_role": "Security Engineer", "experience": "Intermediate", "skill_level": 0.75},
    {"name": "Omar Hassan", "email": "omar.hassan@cyberdefense.com", "department": "DevSecOps", "employee_role": "DevSecOps Engineer", "experience": "Advanced", "skill_level": 0.82},
    {"name": "Nina Petrov", "email": "nina.petrov@cyberdefense.com", "department": "Threat Intelligence", "employee_role": "Threat Hunter", "experience": "Intermediate", "skill_level": 0.65},
]

ROLES_DISTRIBUTION = [
    UserRole.ciso, UserRole.manager, UserRole.manager,
    UserRole.team_lead, UserRole.team_lead,
    UserRole.employee, UserRole.employee, UserRole.employee, UserRole.employee, UserRole.employee,
]

LAB_DEFINITIONS = [
    {"title": "Password Spraying Lab", "category": "Credential Access", "difficulty": "intermediate", "estimated_time": 60},
    {"title": "Kerberoasting Fundamentals", "category": "Credential Access", "difficulty": "advanced", "estimated_time": 90},
    {"title": "LSASS Memory Dumping", "category": "Credential Access", "difficulty": "advanced", "estimated_time": 75},
    {"title": "Phishing Simulation", "category": "Initial Access", "difficulty": "beginner", "estimated_time": 30},
    {"title": "Spearphishing Attachment Analysis", "category": "Initial Access", "difficulty": "intermediate", "estimated_time": 60},
    {"title": "Exploit Public-Facing Application", "category": "Initial Access", "difficulty": "advanced", "estimated_time": 120},
    {"title": "PowerShell Execution Lab", "category": "Execution", "difficulty": "beginner", "estimated_time": 30},
    {"title": "WMI Command Execution", "category": "Execution", "difficulty": "intermediate", "estimated_time": 45},
    {"title": "Scheduled Task Persistence", "category": "Persistence", "difficulty": "intermediate", "estimated_time": 60},
    {"title": "Registry Run Key Persistence", "category": "Persistence", "difficulty": "beginner", "estimated_time": 30},
    {"title": "Create Account Backdoor", "category": "Persistence", "difficulty": "advanced", "estimated_time": 90},
    {"title": "Service Creation Persistence", "category": "Persistence", "difficulty": "intermediate", "estimated_time": 60},
    {"title": "Process Injection Lab", "category": "Privilege Escalation", "difficulty": "advanced", "estimated_time": 90},
    {"title": "Exploitation for Privilege Escalation", "category": "Privilege Escalation", "difficulty": "expert", "estimated_time": 150},
    {"title": "Token Manipulation Lab", "category": "Privilege Escalation", "difficulty": "advanced", "estimated_time": 75},
    {"title": "Obfuscated Files Detection", "category": "Defense Evasion", "difficulty": "intermediate", "estimated_time": 60},
    {"title": "Indicator Removal Lab", "category": "Defense Evasion", "difficulty": "advanced", "estimated_time": 90},
    {"title": "Masquerading Detection", "category": "Defense Evasion", "difficulty": "intermediate", "estimated_time": 60},
    {"title": "Account Discovery Lab", "category": "Discovery", "difficulty": "beginner", "estimated_time": 30},
    {"title": "Network Service Scanning", "category": "Discovery", "difficulty": "beginner", "estimated_time": 30},
    {"title": "System Information Discovery", "category": "Discovery", "difficulty": "beginner", "estimated_time": 20},
    {"title": "Remote Services Lateral Movement", "category": "Lateral Movement", "difficulty": "advanced", "estimated_time": 90},
    {"title": "Lateral Tool Transfer Lab", "category": "Lateral Movement", "difficulty": "advanced", "estimated_time": 75},
    {"title": "Data from Local System", "category": "Collection", "difficulty": "intermediate", "estimated_time": 45},
    {"title": "Archive Collected Data Lab", "category": "Collection", "difficulty": "intermediate", "estimated_time": 60},
    {"title": "C2 Over DNS Lab", "category": "Command and Control", "difficulty": "advanced", "estimated_time": 90},
    {"title": "Application Layer Protocol C2", "category": "Command and Control", "difficulty": "intermediate", "estimated_time": 60},
    {"title": "Protocol Tunneling Detection", "category": "Command and Control", "difficulty": "advanced", "estimated_time": 75},
    {"title": "Exfiltration Over C2 Channel", "category": "Exfiltration", "difficulty": "advanced", "estimated_time": 90},
    {"title": "Exfiltration Over Alternative Protocol", "category": "Exfiltration", "difficulty": "advanced", "estimated_time": 75},
    {"title": "Data Encrypted for Impact Lab", "category": "Impact", "difficulty": "expert", "estimated_time": 120},
    {"title": "Ransomware Simulation", "category": "Impact", "difficulty": "expert", "estimated_time": 150},
    {"title": "Active Scanning Lab", "category": "Reconnaissance", "difficulty": "beginner", "estimated_time": 30},
    {"title": "Phishing for Information", "category": "Reconnaissance", "difficulty": "beginner", "estimated_time": 30},
    {"title": "Compromise Infrastructure Lab", "category": "Resource Development", "difficulty": "advanced", "estimated_time": 120},
    {"title": "Linux Privilege Escalation", "category": "Privilege Escalation", "difficulty": "advanced", "estimated_time": 90},
    {"title": "Active Directory Security", "category": "Credential Access", "difficulty": "expert", "estimated_time": 120},
    {"title": "Cloud IAM Security Lab", "category": "Initial Access", "difficulty": "intermediate", "estimated_time": 60},
    {"title": "Container Escape Lab", "category": "Privilege Escalation", "difficulty": "expert", "estimated_time": 150},
    {"title": "Network Traffic Analysis", "category": "Discovery", "difficulty": "intermediate", "estimated_time": 60},
    {"title": "SQL Injection Deep Dive", "category": "Initial Access", "difficulty": "intermediate", "estimated_time": 60},
    {"title": "XSS Attack & Defense", "category": "Initial Access", "difficulty": "beginner", "estimated_time": 30},
    {"title": "API Security Testing", "category": "Initial Access", "difficulty": "advanced", "estimated_time": 90},
    {"title": "Docker Container Security", "category": "Privilege Escalation", "difficulty": "advanced", "estimated_time": 90},
    {"title": "Kubernetes Pod Escape", "category": "Privilege Escalation", "difficulty": "expert", "estimated_time": 120},
    {"title": "SIEM Log Analysis", "category": "Detection", "difficulty": "beginner", "estimated_time": 45},
    {"title": "Threat Hunting with YARA", "category": "Detection", "difficulty": "intermediate", "estimated_time": 60},
    {"title": "Memory Forensics Volatility", "category": "Collection", "difficulty": "advanced", "estimated_time": 90},
    {"title": "Malware Static Analysis", "category": "Execution", "difficulty": "advanced", "estimated_time": 120},
    {"title": "Network Packet Capture", "category": "Discovery", "difficulty": "beginner", "estimated_time": 30},
    {"title": "Cloud S3 Bucket Enumeration", "category": "Reconnaissance", "difficulty": "intermediate", "estimated_time": 45},
    {"title": "Azure AD Attack Paths", "category": "Credential Access", "difficulty": "expert", "estimated_time": 120},
    {"title": "GCP IAM Misconfig Audit", "category": "Initial Access", "difficulty": "advanced", "estimated_time": 90},
]

CATEGORY_TO_TACTIC = {
    "Credential Access": "credential-access",
    "Initial Access": "initial-access",
    "Execution": "execution",
    "Persistence": "persistence",
    "Privilege Escalation": "privilege-escalation",
    "Defense Evasion": "defense-evasion",
    "Discovery": "discovery",
    "Lateral Movement": "lateral-movement",
    "Collection": "collection",
    "Command and Control": "command-and-control",
    "Exfiltration": "exfiltration",
    "Impact": "impact",
    "Reconnaissance": "reconnaissance",
    "Resource Development": "resource-development",
}

TECHNIQUES_PER_CATEGORY = {
    "Credential Access": [
        ("T1110", "Brute Force"), ("T1003", "OS Credential Dumping"),
        ("T1558", "Steal or Forge Kerberos Tickets"), ("T1557", "Adversary-in-the-Middle"),
    ],
    "Initial Access": [
        ("T1566", "Phishing"), ("T1190", "Exploit Public-Facing Application"),
        ("T1133", "External Remote Services"), ("T1078", "Valid Accounts"),
    ],
    "Execution": [
        ("T1059", "Command and Scripting Interpreter"), ("T1203", "Exploitation for Client Execution"),
        ("T1047", "Windows Management Instrumentation"),
    ],
    "Persistence": [
        ("T1053", "Scheduled Task/Job"), ("T1547", "Boot or Logon Autostart Execution"),
        ("T1136", "Create Account"), ("T1543", "Create or Modify System Process"),
    ],
    "Privilege Escalation": [
        ("T1068", "Exploitation for Privilege Escalation"), ("T1055", "Process Injection"),
        ("T1134", "Access Token Manipulation"),
    ],
    "Defense Evasion": [
        ("T1027", "Obfuscated Files or Information"), ("T1070", "Indicator Removal"),
        ("T1036", "Masquerading"), ("T1562", "Impair Defenses"),
    ],
    "Discovery": [
        ("T1087", "Account Discovery"), ("T1046", "Network Service Discovery"),
        ("T1082", "System Information Discovery"),
    ],
    "Lateral Movement": [
        ("T1021", "Remote Services"), ("T1570", "Lateral Tool Transfer"),
    ],
    "Collection": [
        ("T1005", "Data from Local System"), ("T1560", "Archive Collected Data"),
    ],
    "Command and Control": [
        ("T1071", "Application Layer Protocol"), ("T1572", "Protocol Tunneling"),
        ("T1090", "Proxy"),
    ],
    "Exfiltration": [
        ("T1041", "Exfiltration Over C2 Channel"), ("T1048", "Exfiltration Over Alternative Protocol"),
    ],
    "Impact": [
        ("T1486", "Data Encrypted for Impact"), ("T1485", "Data Destruction"),
    ],
    "Reconnaissance": [
        ("T1595", "Active Scanning"), ("T1589", "Gather Victim Identity Information"),
    ],
    "Resource Development": [
        ("T1584", "Compromise Infrastructure"), ("T1587", "Develop Capabilities"),
    ],
}

FAILED_TOPICS_BY_CATEGORY = {
    "Credential Access": ["Kerberos ticket forging", "LSASS protection bypass", "Password policy enforcement"],
    "Initial Access": ["Phishing email detection", "Web application hardening", "VPN security configuration"],
    "Execution": ["Script block logging", "AMSI bypass detection", "WMI monitoring"],
    "Persistence": ["Scheduled task auditing", "Registry monitoring", "Service account management"],
    "Privilege Escalation": ["UAC bypass prevention", "Token privilege monitoring", "Process isolation"],
    "Defense Evasion": ["Obfuscation detection", "Log integrity monitoring", "Code signing validation"],
    "Discovery": ["Network segmentation", "Asset inventory management", "Permission auditing"],
    "Lateral Movement": ["Network segmentation enforcement", "East-west traffic monitoring"],
    "Collection": ["Data classification", "DLP policy enforcement", "Storage encryption"],
    "Command and Control": ["DNS monitoring", "Proxy detection", "Traffic analysis"],
    "Exfiltration": ["Bandwidth monitoring", "DLP implementation", "Encrypted channel detection"],
    "Impact": ["Backup verification", "Ransomware protection", "Incident response planning"],
    "Reconnaissance": ["OSINT monitoring", "Perimeter security", "Attack surface reduction"],
    "Resource Development": ["Infrastructure monitoring", "Threat intelligence sharing"],
}


def generate_organization(db: Session, name: str = "CyberDefense Corp") -> Organization:
    existing = db.query(Organization).first()
    if existing:
        return existing
    org = Organization(id=str(uuid.uuid4()), name=name, industry="Technology", size="Medium")
    db.add(org)
    db.flush()
    return org


def generate_departments(db: Session, org_id: str) -> list[Department]:
    db.query(Department).filter(Department.organization_id == org_id).delete()
    db.flush()
    departments = []
    for dept_data in DEPARTMENTS_DATA:
        dept = Department(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            department_name=dept_data["name"],
            manager=dept_data["manager"],
        )
        db.add(dept)
        departments.append(dept)
    db.flush()
    return departments


def generate_users(db: Session, org_id: str) -> list[User]:
    db.query(User).filter(User.organization_id == org_id).delete()
    db.flush()
    users = []
    today = date.today()
    for i, emp_data in enumerate(EMPLOYEES_DATA):
        years_ago = {"Beginner": random.randint(0, 2), "Intermediate": random.randint(2, 5), "Advanced": random.randint(5, 12)}
        exp = emp_data["experience"]
        join_date = today - timedelta(days=years_ago[exp] * 365 + random.randint(0, 300))
        user = User(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            name=emp_data["name"],
            email=emp_data["email"],
            role=ROLES_DISTRIBUTION[i],
            department=emp_data["department"],
            employee_role=emp_data["employee_role"],
            experience=exp,
            skill_level=emp_data["skill_level"],
            joining_date=join_date,
        )
        db.add(user)
        users.append(user)
    db.flush()
    return users


def generate_labs(db: Session) -> list[Lab]:
    existing = db.query(Lab).count()
    if existing >= len(LAB_DEFINITIONS):
        return db.query(Lab).all()
    db.query(MitreMapping).delete()
    db.query(NistMapping).delete()
    db.query(UserResult).delete()
    db.query(Lab).delete()
    db.flush()
    labs = []
    for defn in LAB_DEFINITIONS:
        lab = Lab(
            id=str(uuid.uuid4()),
            title=defn["title"],
            category=defn["category"],
            difficulty=LabDifficulty(defn["difficulty"]),
            estimated_time=defn.get("estimated_time", 60),
            description=f"Hands-on lab: {defn['title']}. Category: {defn['category']}.",
        )
        db.add(lab)
        labs.append(lab)
    db.flush()
    for lab in labs:
        tactic_shortname = CATEGORY_TO_TACTIC.get(lab.category, "discovery")
        tactic_info = next(
            (t for t in ENTERPRISE_TACTICS if t["shortname"] == tactic_shortname),
            ENTERPRISE_TACTICS[6],
        )
        techniques = TECHNIQUES_PER_CATEGORY.get(lab.category, [("T1082", "System Information Discovery")])
        for tech_id, tech_name in techniques:
            mapping = MitreMapping(
                id=str(uuid.uuid4()), lab_id=lab.id,
                tactic=tactic_shortname, tactic_id=tactic_info["id"],
                technique=tech_name, technique_id=tech_id,
            )
            db.add(mapping)
        nist_funcs = ATTACK_TACTIC_TO_NIST.get(tactic_shortname, ["DETECT"])
        for func_name in nist_funcs:
            categories = NIST_FUNCTION_TO_CATEGORIES.get(func_name, [])
            nist_map = NistMapping(
                id=str(uuid.uuid4()), lab_id=lab.id,
                function=func_name, category=categories[0] if categories else "",
            )
            db.add(nist_map)
    db.flush()
    return labs


def generate_user_results(db: Session, users: list[User], labs: list[Lab], months: int = 12) -> list[UserResult]:
    db.query(UserResult).delete()
    db.flush()
    results = []
    now = datetime.now(timezone.utc)
    np.random.seed(42)
    for user in users:
        skill = user.skill_level
        num_labs = int(np.clip(np.random.normal(35, 10), 15, len(labs)))
        sampled_labs = random.sample(labs, min(num_labs, len(labs)))
        for lab in sampled_labs:
            base_score = float(np.clip(skill * 100 + np.random.normal(0, 12), 0, 100))
            score = int(round(base_score))
            completion_pct = float(np.clip(base_score + np.random.normal(5, 8), 0, 100))
            completed = score >= 50
            attempts = 1 if completed else random.randint(2, 4)
            days_ago = random.randint(1, months * 30)
            comp_time = int(np.clip(np.random.normal(lab.estimated_time * 0.7, 15), 15, 180)) if completed else 0
            failed_topics = []
            if not completed or score < 70:
                cat = lab.category
                available = FAILED_TOPICS_BY_CATEGORY.get(cat, [])
                failed_topics = random.sample(available, min(len(available), random.randint(1, 2)))
            result = UserResult(
                id=str(uuid.uuid4()), user_id=user.id, lab_id=lab.id,
                score=score, completion_pct=round(completion_pct, 1),
                completed=completed, completion_time=comp_time,
                attempts=attempts, failed_topics=failed_topics,
                completed_at=(now - timedelta(days=days_ago, hours=random.randint(0, 23)) if completed else None),
            )
            db.add(result)
            results.append(result)
    db.flush()
    return results


def generate_history(db: Session, org_id: str, months: int = 24) -> list[History]:
    db.query(History).filter(History.organization_id == org_id).delete()
    db.flush()
    history_records = []
    today = date.today()
    base_score = random.uniform(55, 70)
    for i in range(months, 0, -1):
        hist_date = today - timedelta(days=i * 30)
        growth = (months - i) * random.uniform(1.5, 3.0)
        noise = random.gauss(0, 2.0)
        score = min(98, max(30, base_score + growth + noise))
        tactics_with_coverage = {}
        for t in ENTERPRISE_TACTICS:
            base_cov = min(95, max(10, score + random.gauss(-10, 15)))
            tactics_with_coverage[t["shortname"]] = round(base_cov, 1)
        nist_with_scores = {}
        for func in NIST_FUNCTIONS:
            base_nist = min(95, max(10, score + random.gauss(-5, 12)))
            nist_with_scores[func] = round(base_nist, 1)
        record = History(
            id=str(uuid.uuid4()), organization_id=org_id, date=hist_date,
            overall_score=round(score, 1),
            attack_coverage=tactics_with_coverage, nist_scores=nist_with_scores,
        )
        db.add(record)
        history_records.append(record)
    db.flush()
    return history_records


def generate_all(db: Session) -> dict:
    org = generate_organization(db)
    departments = generate_departments(db, org.id)
    users = generate_users(db, org.id)
    labs = generate_labs(db)
    results = generate_user_results(db, users, labs)
    history = generate_history(db, org.id)
    posture = calculate_full_posture(db, org.id)
    score_record = OrganizationScore(
        id=str(uuid.uuid4()), organization_id=org.id,
        overall_score=posture["overall_score"], risk_level=posture["risk_level"],
        attack_coverage=posture["attack_coverage"], nist_scores=posture["nist_scores"],
    )
    db.add(score_record)
    db.commit()
    return {
        "organization": org.name, "users": len(users), "labs": len(labs),
        "results": len(results), "history_months": len(history),
        "overall_score": posture["overall_score"], "risk_level": posture["risk_level"],
    }
