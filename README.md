# CodeX
Write. Compile. Execute. Java, Python 3 and C through Judge0.

## Run locally (Python 3.10+)
    cd backend
    python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    cp .env.example .env
    uvicorn main:app --reload
Open http://localhost:8000

## Configuration (backend/.env)
- Public instance (default): https://ce.judge0.com. For trials only; your code is sent to it.
- RapidAPI: JUDGE0_URL=https://judge0-ce.p.rapidapi.com, JUDGE0_RAPIDAPI_HOST=judge0-ce.p.rapidapi.com, JUDGE0_KEY=your key
- Self-hosted: set JUDGE0_URL, and JUDGE0_KEY if auth is enabled.

Language IDs (config.py): Java 62, Python 71, C 50. Check GET /languages on your instance.

## Deploy
Use any Python host, with `backend` as the working directory and `frontend` beside it:
`uvicorn main:app --host 0.0.0.0 --port $PORT`. Set the variables on the host and use HTTPS.
The rate limit is in memory and per process; behind a proxy, set uvicorn's --forwarded-allow-ips.

## Test checklist
Run each language, then try stdin, a syntax error, a divide by zero and an endless loop.
