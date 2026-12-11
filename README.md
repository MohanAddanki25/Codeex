# CodeX 2.0
Write. Compile. Execute. A browser-based IDE for **Java (JDK 17)**, **Python 3.14**, **C (GCC 14)**, **C++ (GCC 14)**, and **JavaScript (Node 22)** powered by Judge0 and Monaco Editor.

## Features
- **VS Code-inspired UI**: Dark/Light themes, collapsible sidebar, multi-file tabs, resizable console splitter, status bar, and responsive layout.
- **Monaco Editor**: Syntax highlighting, IntelliSense/snippets, code folding, find & replace, adjustable font size, code formatting (`Shift+Alt+F`), and `Ctrl+Enter` to run.
- **Test-Case Manager**: Create multiple test cases with custom `stdin` and expected output, run individual or all cases, and view Passed/Failed/TLE/Runtime Error results.
- **CodeX AI Assistant**: Optional Gemini-powered assistant (`/api/ai`) for explaining code, finding bugs, fixing errors, optimizing, complexity analysis, generating test cases, and converting between languages.
- **Workspace Management**: Create, rename, and delete files, upload/download source files, auto-save to `localStorage`, and view recent run history.

## Run Locally (Python 3.10+)
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload
```
Open `http://localhost:8000`.

## Environment Variables (`backend/.env`)
| Variable | Default | Description |
|---|---|---|
| `JUDGE0_URL` | `https://ce.judge0.com` | Judge0 API base URL |
| `JUDGE0_KEY` | *(empty)* | RapidAPI key or Judge0 `X-Auth-Token` |
| `JUDGE0_RAPIDAPI_HOST` | *(empty)* | RapidAPI host (e.g. `judge0-ce.p.rapidapi.com`) |
| `RATE_PER_MINUTE` | `20` | Per-IP rate limit per minute |
| `MAX_OUTPUT_CHARS` | `65536` | Max characters returned per output stream |
| `GEMINI_API_KEY` | *(empty)* | Google Gemini API key for AI Assistant |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Gemini model ID |
| `ALLOWED_ORIGINS` | *(empty)* | Comma-separated CORS origins (if needed) |

## API Endpoints
- `GET /api/health` — Returns server status, supported languages, and whether AI is enabled.
- `POST /api/run` — Executes `{ language, source, stdin }` via Judge0.
- `POST /api/ai` — Runs `{ action, language, source, error, target_language }` via Gemini API.

## Deploy to Vercel
The repository includes [vercel.json](vercel.json), [api/index.py](api/index.py), and [requirements.txt](requirements.txt).
1. Import `MohanAddanki25/CodeX` into Vercel.
2. Set environment variables (recommended: RapidAPI Judge0 credentials + `GEMINI_API_KEY`).
3. Deploy.

## Testing
```bash
backend\.venv\Scripts\python.exe -m pytest tests/test_api.py -v
```
