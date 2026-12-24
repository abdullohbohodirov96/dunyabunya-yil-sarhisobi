"""dunyabunya yil sarhisobi 2026. Vercel'da public/ o'zi ochiladi; bu fayl faqat Railway uchun."""
from flask import Flask, abort, send_from_directory
app = Flask(__name__, static_folder="public/static", static_url_path="/static")

@app.get("/")
@app.get("/<any(bobur, alisher, fayoz):kim>")
def sahifa(kim="index"): return send_from_directory("public", f"{kim}.html")

@app.get("/healthz")
def healthz(): return "ok"
