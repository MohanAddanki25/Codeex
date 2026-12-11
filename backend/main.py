import time
from collections import defaultdict, deque
from pathlib import Path
import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
import compiler
import config

app = FastAPI(title="CodeX 2.0")
hits = defaultdict(deque)

if config.ALLOWED_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=config.ALLOWED_ORIGINS,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
    )


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


def _check_rate_limit(client_ip: str):
    q, now = hits[client_ip], time.monotonic()
    while q and now - q[0] > 60:
        q.popleft()
    if len(q) >= config.RATE:
        raise HTTPException(429, "Too many requests. Wait a minute and try again.")
    q.append(now)


class RunRequest(BaseModel):
    language: str
    source: str = Field(max_length=65536)
    stdin: str = Field("", max_length=65536)


class AIRequest(BaseModel):
    action: str
    language: str
    source: str = Field(max_length=65536)
    error: str = Field("", max_length=16384)
    target_language: str = Field("", max_length=32)


AI_PROMPTS = {
    "explain": "Explain what this {language} code does clearly and concisely:\n\n```{language}\n{source}\n```",
    "bugs": "Find any bugs, edge cases, or potential runtime issues in this {language} code:\n\n```{language}\n{source}\n```",
    "fix": "Fix the errors in this {language} code. Return the corrected code in a single fenced code block and briefly explain the fix.\nError:\n{error}\n\nCode:\n```{language}\n{source}\n```",
    "optimize": "Optimize this {language} code for better time/space complexity and readability. Return the improved code in a fenced code block and explain the improvements:\n\n```{language}\n{source}\n```",
    "complexity": "Analyze the time and space complexity (Big-O) of this {language} code:\n\n```{language}\n{source}\n```",
    "testcases": "Generate 3-5 useful test cases (including edge cases) for this {language} code. Format each clearly with Input and Expected Output:\n\n```{language}\n{source}\n```",
    "convert": "Convert this {language} code to {target_language}. Return the converted code in a single fenced code block:\n\n```{language}\n{source}\n```",
}


@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "languages": list(config.LANGS.keys()),
        "ai_enabled": bool(config.GEMINI_API_KEY),
    }


@app.post("/api/run")
async def run(body: RunRequest, request: Request):
    if body.language not in config.LANGS:
        raise HTTPException(400, "Unsupported language.")
    if not body.source.strip():
        raise HTTPException(400, "The editor is empty. Write some code first.")
    client_ip = request.client.host if request.client else "unknown"
    _check_rate_limit(client_ip)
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


@app.post("/api/ai")
async def ai_assist(body: AIRequest, request: Request):
    if not config.GEMINI_API_KEY:
        raise HTTPException(503, "AI Assistant is not configured on this server (missing GEMINI_API_KEY).")
    if body.action not in AI_PROMPTS:
        raise HTTPException(400, "Unsupported AI action.")
    if not body.source.strip():
        raise HTTPException(400, "The editor is empty. Write some code first.")
    client_ip = request.client.host if request.client else "unknown"
    _check_rate_limit(client_ip)

    prompt = AI_PROMPTS[body.action].format(
        language=body.language,
        source=body.source,
        error=body.error or "(none)",
        target_language=body.target_language or "python",
    )
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{config.GEMINI_MODEL}:generateContent"
    try:
        async with httpx.AsyncClient(timeout=25) as http:
            r = await http.post(
                url,
                params={"key": config.GEMINI_API_KEY},
                json={"contents": [{"parts": [{"text": prompt}]}]},
            )
            r.raise_for_status()
            data = r.json()
            text = data["candidates"][0]["content"]["parts"][0]["text"]
            return {"response": text}
    except httpx.HTTPStatusError:
        raise HTTPException(502, "AI service rejected the request.")
    except (httpx.HTTPError, KeyError, IndexError, ValueError):
        raise HTTPException(502, "Cannot reach the AI service.")


app.mount("/", StaticFiles(directory=Path(__file__).parent.parent / "frontend", html=True))
