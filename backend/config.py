import os
from dotenv import load_dotenv

load_dotenv()

URL = os.getenv("JUDGE0_URL", "https://ce.judge0.com").rstrip("/")
KEY = os.getenv("JUDGE0_KEY", "")
HOST = os.getenv("JUDGE0_RAPIDAPI_HOST", "")
RATE = int(os.getenv("RATE_PER_MINUTE", "20"))
MAX_OUTPUT_CHARS = int(os.getenv("MAX_OUTPUT_CHARS", "65536"))

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

ALLOWED_ORIGINS = [
    o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()
]

LANGS = {
    "java": 91,        # Java (JDK 17.0.6)
    "python": 113,     # Python (3.14.0)
    "c": 103,          # C (GCC 14.1.0)
    "cpp": 105,        # C++ (GCC 14.1.0)
    "javascript": 102  # JavaScript (Node.js 22.08.0)
}
