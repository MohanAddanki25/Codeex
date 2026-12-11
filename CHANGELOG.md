# Changelog

## [2.0.0] - 2026-12-11
### Added
- VS Code-inspired IDE layout with collapsible sidebar, multi-file tabs, resizable console splitter, and status bar.
- Support for C++ (GCC 14.1.0, ID 105) and JavaScript (Node.js 22.08.0, ID 102) alongside Java (JDK 17.0.6, ID 91), Python (3.14.0, ID 113), and C (GCC 14.1.0, ID 103).
- Competitive programming Test-Case Manager (`frontend/js/testcases.js`) with per-case and batch execution.
- CodeX AI Assistant (`POST /api/ai`, `frontend/js/ai.js`) powered by Gemini API with user-approved code application.
- Execution cancellation (`AbortController`), font size controls, code formatting, confirmation modals, and `GET /api/health`.
- Security headers middleware (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`), configurable CORS, and output truncation (`MAX_OUTPUT_CHARS`).
- Automated backend unit tests in `tests/test_api.py`.
