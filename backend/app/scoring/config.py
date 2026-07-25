import json
import os
from pathlib import Path

CONFIG_PATH = Path(__file__).parent.parent.parent / "data" / "scoring_config.json"


def load_scoring_config() -> dict:
    if CONFIG_PATH.exists():
        with open(CONFIG_PATH) as f:
            return json.load(f)
    return {
        "weights": {
            "attack_coverage": 0.35,
            "nist_maturity": 0.30,
            "lab_completion": 0.20,
            "score_average": 0.15,
        },
        "risk_thresholds": {
            "critical": 40,
            "high": 60,
            "medium": 75,
            "good": 90,
            "excellent": 100,
        },
        "attack_tactic_weights": {},
        "nist_function_weights": {},
    }


WEIGHTS = load_scoring_config()["weights"]
RISK_THRESHOLDS = load_scoring_config()["risk_thresholds"]
ATTACK_TACTIC_WEIGHTS = load_scoring_config().get("attack_tactic_weights", {})
NIST_FUNCTION_WEIGHTS = load_scoring_config().get("nist_function_weights", {})

ENTERPRISE_TACTICS = [
    {"id": "TA0043", "name": "Reconnaissance", "shortname": "reconnaissance"},
    {"id": "TA0042", "name": "Resource Development", "shortname": "resource-development"},
    {"id": "TA0001", "name": "Initial Access", "shortname": "initial-access"},
    {"id": "TA0002", "name": "Execution", "shortname": "execution"},
    {"id": "TA0003", "name": "Persistence", "shortname": "persistence"},
    {"id": "TA0004", "name": "Privilege Escalation", "shortname": "privilege-escalation"},
    {"id": "TA0005", "name": "Defense Evasion", "shortname": "defense-evasion"},
    {"id": "TA0006", "name": "Credential Access", "shortname": "credential-access"},
    {"id": "TA0007", "name": "Discovery", "shortname": "discovery"},
    {"id": "TA0008", "name": "Lateral Movement", "shortname": "lateral-movement"},
    {"id": "TA0009", "name": "Collection", "shortname": "collection"},
    {"id": "TA0011", "name": "Command and Control", "shortname": "command-and-control"},
    {"id": "TA0010", "name": "Exfiltration", "shortname": "exfiltration"},
    {"id": "TA0040", "name": "Impact", "shortname": "impact"},
]

NIST_FUNCTIONS = ["GOVERN", "IDENTIFY", "PROTECT", "DETECT", "RESPOND", "RECOVER"]

NIST_FUNCTION_TO_CATEGORIES = {
    "GOVERN": ["GV.OC", "GV.RM", "GV.RR", "GV.PO", "GV.OV", "GV.SC"],
    "IDENTIFY": ["ID.AM", "ID.RA", "ID.IM"],
    "PROTECT": ["PR.AA", "PR.AT", "PR.DS", "PR.PS", "PR.IR"],
    "DETECT": ["DE.CM", "DE.AE"],
    "RESPOND": ["RS.MA", "RS.AN", "RS.CO", "RS.MI"],
    "RECOVER": ["RC.RP", "RC.CO"],
}

ATTACK_TACTIC_TO_NIST = {
    "reconnaissance": ["IDENTIFY"],
    "resource-development": ["IDENTIFY", "GOVERN"],
    "initial-access": ["PROTECT", "IDENTIFY"],
    "execution": ["PROTECT", "DETECT"],
    "persistence": ["PROTECT", "DETECT"],
    "privilege-escalation": ["PROTECT", "DETECT"],
    "defense-evasion": ["DETECT", "PROTECT"],
    "credential-access": ["PROTECT", "DETECT"],
    "discovery": ["DETECT", "IDENTIFY"],
    "lateral-movement": ["PROTECT", "DETECT"],
    "collection": ["DETECT", "PROTECT"],
    "command-and-control": ["DETECT", "RESPOND"],
    "exfiltration": ["DETECT", "RESPOND"],
    "impact": ["RESPOND", "RECOVER"],
}
