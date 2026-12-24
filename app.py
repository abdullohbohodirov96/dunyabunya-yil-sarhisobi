"""dunyabunya yil sarhisobi 2026: taklifnoma sahifasi (Railway)."""
import os
from pathlib import Path
from flask import Flask, Response, request

app = Flask(__name__)
PAGE = (Path(__file__).parent / "index.html").read_text("utf-8")

@app.get("/")
def home():
    d = os.getenv("RAILWAY_PUBLIC_DOMAIN")
    o = f"https://{d}" if d else request.host_url.rstrip("/")
    meta = (f'<meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#e97609"><link rel="icon" href="/static/icon.png">'
            f'<meta property="og:title" content="dunyabunya: yil sarhisobi oqshomiga taklif etamiz">'
            f'<meta property="og:description" content="30-dekabr, chorshanba, soat 19:00. Sulola to‘yxonasi.">'
            f'<meta property="og:image" content="{o}/static/og.jpg">')
    return Response(PAGE.replace("<!--META-->", meta), mimetype="text/html")

@app.get("/healthz")
def healthz(): return "ok"
