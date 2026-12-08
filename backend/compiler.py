import asyncio, base64, httpx
import config

def enc(s): return base64.b64encode(s.encode()).decode()
def dec(s): return base64.b64decode(s).decode(errors="replace") if s else ""

async def execute(lang, source, stdin):
    headers = {}
    if config.HOST:
        headers = {"X-RapidAPI-Key": config.KEY, "X-RapidAPI-Host": config.HOST}
    elif config.KEY:
        headers = {"X-Auth-Token": config.KEY}
    body = {"language_id": config.LANGS[lang], "source_code": enc(source), "stdin": enc(stdin),
            "cpu_time_limit": 5, "wall_time_limit": 10, "memory_limit": 256000, "enable_network": False}
    async with httpx.AsyncClient(base_url=config.URL, headers=headers, timeout=15) as http:
        r = await http.post("/submissions?base64_encoded=true&wait=false", json=body)
        r.raise_for_status()
        token = r.json()["token"]
        for _ in range(40):
            await asyncio.sleep(0.75)
            r = await http.get(f"/submissions/{token}?base64_encoded=true")
            r.raise_for_status()
            d = r.json()
            if d["status"]["id"] > 2:
                return {"status": d["status"]["description"], "status_id": d["status"]["id"],
                        "time": d.get("time"), "memory": d.get("memory"),
                        **{k: dec(d.get(k)) for k in ("stdout", "stderr", "compile_output", "message")}}
    raise TimeoutError
