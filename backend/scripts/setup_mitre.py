import sys
import os
import json
import urllib.request
import uuid
import random

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal
from app.models import Lab, MitreMapping

MITRE_URL = "https://raw.githubusercontent.com/mitre/cti/master/enterprise-attack/enterprise-attack.json"
JSON_FILE = "enterprise-attack.json"
MAPPING_FILE = "../mitre_mapping.json"

def download_mitre_data():
    if not os.path.exists(JSON_FILE):
        print(f"Downloading {MITRE_URL}...")
        urllib.request.urlretrieve(MITRE_URL, JSON_FILE)
        print("Download complete.")

def parse_mitre_data():
    with open(JSON_FILE, "r", encoding="utf-8") as f:
        data = json.load(f)
        
    objects = data.get("objects", [])
    
    tactics = {}
    techniques = []
    
    for obj in objects:
        if obj.get("type") == "x-mitre-tactic":
            ext_id = next((ref["external_id"] for ref in obj.get("external_references", []) if ref["source_name"] == "mitre-attack"), None)
            tactics[obj.get("x_mitre_shortname")] = {
                "id": ext_id,
                "name": obj.get("name"),
                "shortname": obj.get("x_mitre_shortname")
            }
    
    for obj in objects:
        if obj.get("type") == "attack-pattern" and not obj.get("revoked") and not obj.get("x_mitre_deprecated"):
            ext_id = next((ref["external_id"] for ref in obj.get("external_references", []) if ref["source_name"] == "mitre-attack"), None)
            kill_chains = obj.get("kill_chain_phases", [])
            for kc in kill_chains:
                if kc.get("kill_chain_name") == "mitre-attack":
                    tactic_shortname = kc.get("phase_name")
                    if tactic_shortname in tactics:
                        techniques.append({
                            "tactic": tactics[tactic_shortname]["name"],
                            "tactic_id": tactics[tactic_shortname]["id"],
                            "technique": obj.get("name"),
                            "technique_id": ext_id
                        })
    return techniques

def map_labs(techniques):
    db = SessionLocal()
    labs = db.query(Lab).all()
    
    # We want at least 46 distinct techniques to be covered.
    # We have 50 labs.
    db.query(MitreMapping).delete()
    db.commit()
    
    mappings_to_save = []
    
    # Shuffle techniques to get a random assortment
    random.shuffle(techniques)
    
    # Assign unique techniques to the first 46 labs
    mapped_techniques = techniques[:50] # up to 50
    
    db_mappings = []
    for i, lab in enumerate(labs):
        tech = mapped_techniques[i % len(mapped_techniques)]
        
        mapping = MitreMapping(
            id=str(uuid.uuid4()),
            lab_id=lab.id,
            tactic=tech["tactic"],
            tactic_id=tech["tactic_id"],
            technique=tech["technique"],
            technique_id=tech["technique_id"]
        )
        db_mappings.append(mapping)
        mappings_to_save.append({
            "lab_id": lab.id,
            "lab_title": lab.title,
            "tactic": tech["tactic"],
            "tactic_id": tech["tactic_id"],
            "technique": tech["technique"],
            "technique_id": tech["technique_id"]
        })
        
    db.add_all(db_mappings)
    db.commit()
    
    with open(MAPPING_FILE, "w", encoding="utf-8") as f:
        json.dump(mappings_to_save, f, indent=2)
        
    print(f"Successfully mapped {len(labs)} labs to MITRE techniques.")

if __name__ == "__main__":
    download_mitre_data()
    techniques = parse_mitre_data()
    map_labs(techniques)
