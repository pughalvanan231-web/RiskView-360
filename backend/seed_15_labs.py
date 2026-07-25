import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal
from app.models import Lab
import uuid

db = SessionLocal()

labs_data = [
    {"title": "Advanced Static Malware Analysis Using PEstudio", "category": "Analysis", "difficulty": "intermediate", "desc": "This lab introduces learners to advanced static malware analysis techniques utilizing PEstudio to extract key artifacts and indicators."},
    {"title": "Anti-Analysis Lab", "category": "Defense Evasion", "difficulty": "intermediate", "desc": "This lab focuses on advanced anti-analysis techniques used by malware to evade detection and hinder reverse engineering efforts."},
    {"title": "Apache Access Combined Log Analysis", "category": "Log Analysis", "difficulty": "beginner", "desc": "This lab focuses on understanding the Apache Access Combined log format and analyzing it to identify potential web attacks and anomalies."},
    {"title": "API & Modern Application Security – Foundations", "category": "Application Security", "difficulty": "beginner", "desc": "In this lab, you will step into the role of an attacker analyzing modern applications to understand fundamental API vulnerabilities."},
    {"title": "Windows Privilege Escalation Essentials", "category": "Privilege Escalation", "difficulty": "intermediate", "desc": "Learn the core techniques for escalating privileges on a Windows environment by exploiting common misconfigurations and vulnerable services."},
    {"title": "Network Traffic Analysis and PCAP Decrypting", "category": "Network Security", "difficulty": "expert", "desc": "Dive deep into packet capture files to decrypt TLS traffic, identify malicious payloads, and extract exfiltrated data."},
    {"title": "Active Directory Exploitation – Kerberoasting", "category": "Credential Access", "difficulty": "advanced", "desc": "This lab demonstrates how attackers target service principal names (SPNs) in AD environments to extract and crack service tickets offline."},
    {"title": "Linux Rootkit Detection and Removal", "category": "Incident Response", "difficulty": "expert", "desc": "A hands-on challenge to identify, analyze, and remove stealthy rootkits deployed on a compromised Linux server."},
    {"title": "Phishing Email Header Analysis", "category": "Email Security", "difficulty": "beginner", "desc": "Master the art of reading raw email headers to trace the origin of phishing campaigns and identify spoofed sender domains."},
    {"title": "Cloud Security Posture Management (CSPM)", "category": "Cloud Security", "difficulty": "intermediate", "desc": "Assess and remediate misconfigured AWS S3 buckets, IAM roles, and security groups in a simulated cloud environment."},
    {"title": "Buffer Overflow Exploitation on x86", "category": "Exploit Development", "difficulty": "advanced", "desc": "Understand memory corruption vulnerabilities by writing a custom buffer overflow exploit for a vulnerable 32-bit application."},
    {"title": "Ransomware Behavior Analysis in Sandbox", "category": "Malware Analysis", "difficulty": "advanced", "desc": "Execute live ransomware in an isolated sandbox environment to map its execution flow, persistence mechanisms, and encryption techniques."},
    {"title": "Web Shell Detection and Forensics", "category": "Digital Forensics", "difficulty": "intermediate", "desc": "Investigate a compromised web server to locate hidden web shells, analyze access logs, and determine the scope of the breach."},
    {"title": "Zero Trust Network Access (ZTNA) Deployment", "category": "Architecture", "difficulty": "expert", "desc": "Design and implement a Zero Trust architecture to secure remote access to internal corporate applications and resources."},
    {"title": "IoT Firmware Reverse Engineering", "category": "Hardware Security", "difficulty": "advanced", "desc": "Extract and analyze the firmware of a vulnerable IoT device to uncover hardcoded credentials and backdoor access points."}
]

for lab in labs_data:
    new_lab = Lab(
        id=str(uuid.uuid4()),
        title=lab["title"],
        category=lab["category"],
        difficulty=lab["difficulty"],
        description=lab["desc"],
        estimated_time=60
    )
    db.add(new_lab)

db.commit()
print("Successfully inserted 15 labs!")
