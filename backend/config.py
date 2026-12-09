import os
from dotenv import load_dotenv
load_dotenv()
URL = os.getenv("JUDGE0_URL", "https://ce.judge0.com").rstrip("/")
KEY = os.getenv("JUDGE0_KEY", "")
HOST = os.getenv("JUDGE0_RAPIDAPI_HOST", "")
RATE = int(os.getenv("RATE_PER_MINUTE", "20"))
LANGS = {"java": 91, "python": 113, "c": 103}
