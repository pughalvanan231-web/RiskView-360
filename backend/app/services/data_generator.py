import random
import uuid
from datetime import datetime, timedelta, timezone, date
from sqlalchemy.orm import Session
from app.models import (
    Organization, User, UserRole, Lab, LabDifficulty,
    UserResult, MitreMapping, NistMapping, OrganizationScore, History,
)
from app.scoring.config import ENTERPRISE_TACTICS, NIST_FUNCTIONS, NIST_FUNCTION_TO_CATEGORIES, ATTACK_TACTIC_TO_NIST
from app.scoring.calculator import calculate_full_posture

DEPARTMENTS = ["Backend Engineering", "Frontend Engineering", "Cloud Infrastructure", "Network Security", "SOC Operations", "Threat Intelligence", "Incident Response", "DevSecOps", "Digital Forensics", "GRC"]

LAB_DEFINITIONS = [
    {"title": "Password Spraying Lab", "category": "Credential Access", "difficulty": "intermediate"},
    {"title": "Kerberoasting Fundamentals", "category": "Credential Access", "difficulty": "advanced"},
    {"title": "LSASS Memory Dumping", "category": "Credential Access", "difficulty": "advanced"},
    {"title": "Phishing Simulation", "category": "Initial Access", "difficulty": "beginner"},
    {"title": "Spearphishing Attachment Analysis", "category": "Initial Access", "difficulty": "intermediate"},
    {"title": "Exploit Public-Facing Application", "category": "Initial Access", "difficulty": "advanced"},
    {"title": "PowerShell Execution Lab", "category": "Execution", "difficulty": "beginner"},
    {"title": "WMI Command Execution", "category": "Execution", "difficulty": "intermediate"},
    {"title": "Scheduled Task Persistence", "category": "Persistence", "difficulty": "intermediate"},
    {"title": "Registry Run Key Persistence", "category": "Persistence", "difficulty": "beginner"},
    {"title": "Create Account Backdoor", "category": "Persistence", "difficulty": "advanced"},
    {"title": "Service Creation Persistence", "category": "Persistence", "difficulty": "intermediate"},
    {"title": "Process Injection Lab", "category": "Privilege Escalation", "difficulty": "advanced"},
    {"title": "Exploitation for Privilege Escalation", "category": "Privilege Escalation", "difficulty": "expert"},
    {"title": "Token Manipulation Lab", "category": "Privilege Escalation", "difficulty": "advanced"},
    {"title": "Obfuscated Files Detection", "category": "Defense Evasion", "difficulty": "intermediate"},
    {"title": "Indicator Removal Lab", "category": "Defense Evasion", "difficulty": "advanced"},
    {"title": "Masquerading Detection", "category": "Defense Evasion", "difficulty": "intermediate"},
    {"title": "Account Discovery Lab", "category": "Discovery", "difficulty": "beginner"},
    {"title": "Network Service Scanning", "category": "Discovery", "difficulty": "beginner"},
    {"title": "System Information Discovery", "category": "Discovery", "difficulty": "beginner"},
    {"title": "Remote Services Lateral Movement", "category": "Lateral Movement", "difficulty": "advanced"},
    {"title": "Lateral Tool Transfer Lab", "category": "Lateral Movement", "difficulty": "advanced"},
    {"title": "Data from Local System", "category": "Collection", "difficulty": "intermediate"},
    {"title": "Archive Collected Data Lab", "category": "Collection", "difficulty": "intermediate"},
    {"title": "C2 Over DNS Lab", "category": "Command and Control", "difficulty": "advanced"},
    {"title": "Application Layer Protocol C2", "category": "Command and Control", "difficulty": "intermediate"},
    {"title": "Protocol Tunneling Detection", "category": "Command and Control", "difficulty": "advanced"},
    {"title": "Exfiltration Over C2 Channel", "category": "Exfiltration", "difficulty": "advanced"},
    {"title": "Exfiltration Over Alternative Protocol", "category": "Exfiltration", "difficulty": "advanced"},
    {"title": "Data Encrypted for Impact Lab", "category": "Impact", "difficulty": "expert"},
    {"title": "Ransomware Simulation", "category": "Impact", "difficulty": "expert"},
    {"title": "Active Scanning Lab", "category": "Reconnaissance", "difficulty": "beginner"},
    {"title": "Phishing for Information", "category": "Reconnaissance", "difficulty": "beginner"},
    {"title": "Compromise Infrastructure Lab", "category": "Resource Development", "difficulty": "advanced"},
    {"title": "Linux Privilege Escalation", "category": "Privilege Escalation", "difficulty": "advanced"},
    {"title": "Active Directory Security", "category": "Credential Access", "difficulty": "expert"},
    {"title": "Cloud IAM Security Lab", "category": "Initial Access", "difficulty": "intermediate"},
    {"title": "Container Escape Lab", "category": "Privilege Escalation", "difficulty": "expert"},
    {"title": "Network Traffic Analysis", "category": "Discovery", "difficulty": "intermediate"},
    {"title": "SQL Injection Deep Dive", "category": "Initial Access", "difficulty": "intermediate"},
    {"title": "XSS Attack & Defense", "category": "Initial Access", "difficulty": "beginner"},
    {"title": "API Security Testing", "category": "Initial Access", "difficulty": "advanced"},
    {"title": "Docker Container Security", "category": "Privilege Escalation", "difficulty": "advanced"},
    {"title": "Kubernetes Pod Escape", "category": "Privilege Escalation", "difficulty": "expert"},
    {"title": "SIEM Log Analysis", "category": "Detection", "difficulty": "beginner"},
    {"title": "Threat Hunting with YARA", "category": "Detection", "difficulty": "intermediate"},
    {"title": "Memory Forensics Volatility", "category": "Collection", "difficulty": "advanced"},
    {"title": "Malware Static Analysis", "category": "Execution", "difficulty": "advanced"},
    {"title": "Network Packet Capture", "category": "Discovery", "difficulty": "beginner"},
    {"title": "Cloud S3 Bucket Enumeration", "category": "Reconnaissance", "difficulty": "intermediate"},
    {"title": "Azure AD Attack Paths", "category": "Credential Access", "difficulty": "expert"},
    {"title": "GCP IAM Misconfig Audit", "category": "Initial Access", "difficulty": "advanced"},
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


def generate_organization(db: Session, name: str = "CyberDefense Corp") -> Organization:
    existing = db.query(Organization).first()
    if existing:
        return existing
    org = Organization(id=str(uuid.uuid4()), name=name, industry="Technology")
    db.add(org)
    db.flush()
    return org


def generate_users(db: Session, org_id: str, count: int = 100) -> list[User]:
    db.query(User).filter(User.organization_id == org_id).delete()
    db.flush()

    first_names = ["Alice", "Bob", "Carlos", "Diana", "Elena", "Frank", "Grace", "Henry", "Iris", "James",
                   "Karen", "Leo", "Maya", "Nathan", "Olivia", "Paul", "Quinn", "Rachel", "Sam", "Tara",
                   "Uma", "Victor", "Wendy", "Xavier", "Yara", "Zach", "Aisha", "Ben", "Carmen", "David",
                   "Eva", "Felix", "Gina", "Hugo", "Ivy", "Jake", "Kira", "Liam", "Mia", "Noah",
                   "Olive", "Pete", "Rita", "Seth", "Tina", "Uri", "Vera", "Will", "Xena", "Yuki",
                   "Zara", "Adam", "Bella", "Cole", "Dawn", "Eli", "Faye", "Gus", "Hana", "Ivan",
                   "Jade", "Kyle", "Luna", "Mark", "Nina", "Omar", "Pia", "Reed", "Sage", "Troy",
                   "Una", "Vince", "Wren", "Xander", "Yolanda", "Zeke", "Amber", "Blake", "Chloe", "Derek",
                   "Eric", "Fiona", "Glen", "Holly", "Ian", "Jade", "Kurt", "Lily", "Mason", "Nora",
                   "Oscar", "Piper", "Quinn", "Ruth", "Scott", "Tessa", "Uriah", "Val", "Wade", "Xyla"]
    last_names = ["Chen", "Patel", "Rodriguez", "Kim", "Mueller", "Santos", "Nakamura", "Anderson",
                  "Okafor", "Singh", "Johansson", "Ali", "Fernandez", "Taylor", "Park", "Nguyen",
                  "Ivanov", "Costa", "Yamamoto", "Schmidt", "Ahmad", "Berg", "Cruz", "Dias",
                  "Eriksson", "Ferreira", "Garcia", "Hansen", "Ito", "Jensen", "Khan", "Larsson",
                  "Morales", "Nielsen", "Olsen", "Petrov", "Reis", "Svensson", "Torres", "Ueda",
                  "Vasquez", "Wagner", "Xu", "Zhang", "Abbott", "Brooks", "Coleman", "Dixon",
                  "Evans", "Fisher", "Grant", "Hill", "Ingram", "Jordan", "Knight", "Lambert",
                  "Miles", "Norris", "Owens", "Palmer", "Quinn", "Reeves", "Stone", "Turner",
                  "Underwood", "Vega", "Walsh", "York", "Zimmerman", "Adams", "Bishop", "Crawford",
                  "Dunn", "Edwards", "Fowler", "Graham", "Hayes", "Inman", "Jennings", "Kelley",
                  "Lawrence", "Mason", "Nash", "O'Brien", "Perry", "Ray", "Sullivan", "Thompson",
                  "Vogt", "Webster", "Young", "Zhang", "Alvarez", "Bennett", "Chambers", "Drake"]
    roles_pool = (
        [UserRole.ciso] * 3 +
        [UserRole.manager] * 12 +
        [UserRole.employee] * 85
    )
    random.shuffle(roles_pool)

    users = []
    for i in range(min(count, len(first_names))):
        dept = DEPARTMENTS[i % len(DEPARTMENTS)]
        user = User(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            name=f"{first_names[i]} {last_names[i % len(last_names)]}",
            email=f"{first_names[i].lower()}.{last_names[i % len(last_names)].lower()}@cyberdefense.com",
            role=roles_pool[i],
            department=dept,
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
                id=str(uuid.uuid4()),
                lab_id=lab.id,
                tactic=tactic_shortname,
                tactic_id=tactic_info["id"],
                technique=tech_name,
                technique_id=tech_id,
            )
            db.add(mapping)

        nist_funcs = ATTACK_TACTIC_TO_NIST.get(tactic_shortname, ["DETECT"])
        for func_name in nist_funcs:
            categories = NIST_FUNCTION_TO_CATEGORIES.get(func_name, [])
            nist_map = NistMapping(
                id=str(uuid.uuid4()),
                lab_id=lab.id,
                function=func_name,
                category=categories[0] if categories else "",
            )
            db.add(nist_map)
    db.flush()
    return labs


def generate_user_results(
    db: Session, users: list[User], labs: list[Lab], months: int = 12
) -> list[UserResult]:
    db.query(UserResult).delete()
    db.flush()

    results = []
    now = datetime.now(timezone.utc)

    for user in users:
        skill_level = random.uniform(0.5, 0.95)
        num_labs = random.randint(15, len(labs))
        sampled_labs = random.sample(labs, min(num_labs, len(labs)))

        for lab in sampled_labs:
            base_score = int(skill_level * 100 + random.gauss(0, 15))
            score = max(0, min(100, base_score))
            completed = score >= 50
            attempts = 1 if completed else random.randint(1, 3)
            days_ago = random.randint(1, months * 30)
            comp_time = random.randint(15, 120) if completed else 0

            result = UserResult(
                id=str(uuid.uuid4()),
                user_id=user.id,
                lab_id=lab.id,
                score=score,
                completed=completed,
                completion_time=comp_time,
                attempts=attempts,
                completed_at=(
                    now - timedelta(days=days_ago, hours=random.randint(0, 23))
                    if completed
                    else None
                ),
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
            id=str(uuid.uuid4()),
            organization_id=org_id,
            date=hist_date,
            overall_score=round(score, 1),
            attack_coverage=tactics_with_coverage,
            nist_scores=nist_with_scores,
        )
        db.add(record)
        history_records.append(record)
    db.flush()
    return history_records


def generate_all(db: Session) -> dict:
    org = generate_organization(db)
    users = generate_users(db, org.id)
    labs = generate_labs(db)
    results = generate_user_results(db, users, labs)
    history = generate_history(db, org.id)

    posture = calculate_full_posture(db, org.id)
    score_record = OrganizationScore(
        id=str(uuid.uuid4()),
        organization_id=org.id,
        overall_score=posture["overall_score"],
        risk_level=posture["risk_level"],
        attack_coverage=posture["attack_coverage"],
        nist_scores=posture["nist_scores"],
    )
    db.add(score_record)
    db.commit()

    return {
        "organization": org.name,
        "users": len(users),
        "labs": len(labs),
        "results": len(results),
        "history_months": len(history),
        "overall_score": posture["overall_score"],
        "risk_level": posture["risk_level"],
    }
