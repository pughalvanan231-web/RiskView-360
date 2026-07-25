import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal
from app.models import Lab
import uuid
import random

db = SessionLocal()

# Clear existing labs
db.query(Lab).delete()
db.commit()

topics = [
    "Malware Analysis", "Network Forensics", "Web Application Security", 
    "Privilege Escalation", "Active Directory Exploitation", "Incident Response",
    "Cloud Security", "IoT Firmware Analysis", "Cryptography", "Social Engineering"
]

difficulties = ["beginner", "intermediate", "advanced", "expert"]
adjectives = ["Advanced", "Practical", "Introductory", "Definitive", "Tactical", "Strategic", "Hands-on", "Core", "Essential"]
nouns = ["Exploitation", "Analysis", "Defense", "Forensics", "Hunting", "Reconnaissance", "Auditing", "Engineering"]

labs = []
for i in range(50):
    category = random.choice(topics)
    diff = random.choice(difficulties)
    adj = random.choice(adjectives)
    noun = random.choice(nouns)
    title = f"{adj} {category} {noun} {i+1}"
    
    desc = f"In this {diff} lab, you will learn the fundamentals of {category}. We will cover {noun.lower()} techniques focusing on practical scenarios and real-world tools."
    
    labs.append(Lab(
        id=str(uuid.uuid4()),
        title=title,
        category=category,
        difficulty=diff,
        description=desc,
        estimated_time=random.randint(30, 180)
    ))

db.add_all(labs)
db.commit()
print("Successfully cleared database and inserted exactly 50 labs!")
