import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal
from app.api.routes.mitre import get_overall_coverage

db = SessionLocal()
try:
    print(get_overall_coverage(db))
except Exception as e:
    import traceback
    traceback.print_exc()
