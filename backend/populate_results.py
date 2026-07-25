import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal
from app.models import User, Lab
from app.services.data_generator import generate_user_results

db = SessionLocal()
users = db.query(User).all()
labs = db.query(Lab).all()

print(f"Found {len(users)} users and {len(labs)} labs.")
results = generate_user_results(db, users, labs)
db.commit()

print(f"Generated {len(results)} user results.")
