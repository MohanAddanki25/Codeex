import time
from collections import defaultdict, deque
from pathlib import Path
import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
import compiler, config

app = FastAPI(title="CodeX")
hits = defaultdict(deque)

class Run(BaseModel):
    language: str
    source: str = Field(max_length=65536)
    stdin: str = Field("", max_length=65536)

@app.post("/api/run")
async def run(body: Run, request: Request):
    if body.language not in config.LANGS:
        raise HTTPException(400, "Unsupported language.")
    if not body.source.strip():
        raise HTTPException(400, "The editor is empty. Write some code first.")
    q, now = hits[request.client.host], time.monotonic()
    while q and now - q[0] > 60: q.popleft()
    if len(q) >= config.RATE:
        raise HTTPException(429, "Too many runs. Wait a minute and try again.")
    q.append(now)
    try:
        return await compiler.execute(body.language, body.source, body.stdin)
    except TimeoutError:
        raise HTTPException(504, "The compiler took too long to respond.")
    except httpx.HTTPStatusError as e:
        if e.response.status_code == 429:
            raise HTTPException(429, "The compiler service limit was reached. Try later.")
        raise HTTPException(502, "The compiler service rejected the request.")
    except (httpx.HTTPError, KeyError, ValueError):
        raise HTTPException(502, "Cannot reach the compiler service.")

app.mount("/", StaticFiles(directory=Path(__file__).parent.parent / "frontend", html=True))
