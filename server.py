#!/usr/bin/env python3
"""
MONOLITH SYSTEMS — Lightweight Backend Server (SQLite + REST API + Static Files)
Run: python server.py
URL: http://localhost:8080
"""

import json
import math
import os
import sqlite3
import threading
import time
from contextlib import closing
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "monolith.db")
PORT = int(os.environ.get("PORT", "8080"))
DB_LOCK = threading.Lock()


def _connect():
    return sqlite3.connect(DB_PATH, timeout=15.0)


def _finite_float(val, default=0.0, lo=0.0, hi=1e12):
    try:
        n = float(val)
    except (TypeError, ValueError):
        return default
    if not math.isfinite(n):
        return default
    return max(lo, min(hi, n))


def _finite_int(val, default=0, lo=0, hi=10_000_000):
    try:
        f = float(val)
        if not math.isfinite(f):
            return default
        n = int(f)
    except (TypeError, ValueError, OverflowError):
        return default
    return max(lo, min(hi, n))


def init_db():
    with DB_LOCK, closing(_connect()) as conn:
        with conn:
            c = conn.cursor()
            c.execute("PRAGMA journal_mode=WAL")
            c.execute("PRAGMA synchronous=NORMAL")
            c.execute(
                """
                CREATE TABLE IF NOT EXISTS profiles (
                    user_id TEXT PRIMARY KEY,
                    nickname TEXT DEFAULT 'Инженер',
                    balance REAL NOT NULL DEFAULT 25000,
                    earned_total REAL NOT NULL DEFAULT 0,
                    owned_json TEXT NOT NULL,
                    build_json TEXT NOT NULL,
                    rgb_key TEXT NOT NULL DEFAULT 'gold',
                    oc_level INTEGER NOT NULL DEFAULT 0,
                    updated_at INTEGER NOT NULL
                )
                """
            )
            c.execute(
                """
                CREATE TABLE IF NOT EXISTS leaderboard (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    nickname TEXT NOT NULL,
                    cpu_name TEXT NOT NULL,
                    gpu_name TEXT NOT NULL,
                    score INTEGER NOT NULL,
                    tier TEXT NOT NULL,
                    price INTEGER NOT NULL,
                    created_at INTEGER NOT NULL
                )
                """
            )
            # Seed initial realistic world builds if leaderboard is empty
            c.execute("SELECT COUNT(*) FROM leaderboard")
            if c.fetchone()[0] == 0:
                seeds = [
                    ("Kuroda Lab", "AMD Ryzen 9 9950X3D", "NVIDIA RTX 5090 32GB GDDR7", 39240, "MONOLITH S++", 965000, int(time.time()) - 7200),
                    ("NordicRig", "AMD Ryzen 7 9800X3D", "NVIDIA RTX 4090 24GB", 31850, "APEX S+", 548000, int(time.time()) - 5400),
                    ("ApexPro", "Intel Core Ultra 9 285K", "NVIDIA RTX 5080 16GB GDDR7", 29620, "APEX S+", 492000, int(time.time()) - 3600),
                    ("VortexFPS", "AMD Ryzen 7 7800X3D", "ASUS ROG Strix RTX 4080 Super", 26880, "TITANIUM S", 389000, int(time.time()) - 1800),
                ]
                c.executemany(
                    "INSERT INTO leaderboard (nickname, cpu_name, gpu_name, score, tier, price, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                    seeds,
                )


class MonolithHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def _send_json(self, payload, status=200):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except (TypeError, ValueError):
            return None
        if length <= 0 or length > 200_000:
            return None
        raw = self.rfile.read(length)
        try:
            parsed = json.loads(raw.decode("utf-8"))
        except Exception:
            return None
        return parsed if isinstance(parsed, dict) else None

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/health":
            return self._send_json({"ok": True, "engine": "SQLite3", "service": "MONOLITH Backend"})

        if parsed.path == "/api/profile":
            qs = parse_qs(parsed.query)
            uid = (qs.get("id") or ["default"])[0][:64]
            with closing(_connect()) as conn:
                c = conn.cursor()
                c.execute(
                    "SELECT nickname, balance, earned_total, owned_json, build_json, rgb_key, oc_level FROM profiles WHERE user_id = ?",
                    (uid,),
                )
                row = c.fetchone()
            if not row:
                return self._send_json({"found": False})
            return self._send_json(
                {
                    "found": True,
                    "nickname": row[0],
                    "balance": row[1],
                    "earnedTotal": row[2],
                    "owned": json.loads(row[3]),
                    "build": json.loads(row[4]),
                    "rgbKey": row[5],
                    "ocLevel": row[6],
                }
            )

        if parsed.path == "/api/leaderboard":
            with closing(_connect()) as conn:
                c = conn.cursor()
                c.execute(
                    "SELECT nickname, cpu_name, gpu_name, score, tier, price, created_at FROM leaderboard ORDER BY score DESC LIMIT 20"
                )
                rows = [
                    {
                        "nickname": r[0],
                        "cpu": r[1],
                        "gpu": r[2],
                        "score": r[3],
                        "tier": r[4],
                        "price": r[5],
                        "createdAt": r[6],
                    }
                    for r in c.fetchall()
                ]
            return self._send_json({"ok": True, "items": rows})

        clean_path = unquote(parsed.path).lower()
        if clean_path.endswith((".db", ".db-wal", ".db-shm", ".py")) or "/." in clean_path:
            self.send_error(403, "Forbidden")
            return

        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        data = self._read_json()
        if data is None:
            return self._send_json({"ok": False, "error": "Invalid JSON body"}, status=400)

        if parsed.path == "/api/profile":
            uid = str(data.get("userId") or "default")[:64]
            nickname = str(data.get("nickname") or "Инженер")[:32]
            balance = _finite_float(data.get("balance", 25000), default=25000.0, lo=0.0, hi=1e12)
            earned = _finite_float(data.get("earnedTotal", 0), default=0.0, lo=0.0, hi=1e12)
            owned_obj = data.get("owned") if isinstance(data.get("owned"), dict) else {}
            build_obj = data.get("build") if isinstance(data.get("build"), dict) else {}
            owned = json.dumps(owned_obj, ensure_ascii=False)
            build = json.dumps(build_obj, ensure_ascii=False)
            rgb_key = str(data.get("rgbKey") or "gold")[:24]
            oc_level = _finite_int(data.get("ocLevel", 0), default=0, lo=0, hi=20)
            now = int(time.time())
            with DB_LOCK, closing(_connect()) as conn:
                with conn:
                    conn.execute(
                        """
                        INSERT INTO profiles (user_id, nickname, balance, earned_total, owned_json, build_json, rgb_key, oc_level, updated_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        ON CONFLICT(user_id) DO UPDATE SET
                            nickname=excluded.nickname,
                            balance=excluded.balance,
                            earned_total=excluded.earned_total,
                            owned_json=excluded.owned_json,
                            build_json=excluded.build_json,
                            rgb_key=excluded.rgb_key,
                            oc_level=excluded.oc_level,
                            updated_at=excluded.updated_at
                        """,
                        (uid, nickname, balance, earned, owned, build, rgb_key, oc_level, now),
                    )
            return self._send_json({"ok": True})

        if parsed.path == "/api/reset":
            uid = str(data.get("userId") or "default")[:64]
            with DB_LOCK, closing(_connect()) as conn:
                with conn:
                    conn.execute("DELETE FROM profiles WHERE user_id = ?", (uid,))
            return self._send_json({"ok": True})

        if parsed.path == "/api/leaderboard":
            nickname = str(data.get("nickname") or "Инженер").strip()[:28] or "Инженер"
            cpu = str(data.get("cpu") or "")[:64]
            gpu = str(data.get("gpu") or "")[:64]
            score = _finite_int(data.get("score"), default=0, lo=0, hi=1_000_000)
            tier = str(data.get("tier") or "BASE C")[:24]
            price = _finite_int(data.get("price"), default=0, lo=0, hi=100_000_000)
            if score <= 0:
                return self._send_json({"ok": False, "error": "Invalid score"}, status=400)
            with DB_LOCK, closing(_connect()) as conn:
                with conn:
                    conn.execute(
                        "INSERT INTO leaderboard (nickname, cpu_name, gpu_name, score, tier, price, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                        (nickname, cpu, gpu, score, tier, price, int(time.time())),
                    )
            return self._send_json({"ok": True})

        return self._send_json({"error": "Not found"}, status=404)

    def log_message(self, format, *args):
        pass


if __name__ == "__main__":
    init_db()
    print(f"MONOLITH SYSTEMS Backend running on http://localhost:{PORT} (SQLite: {DB_PATH})")
    ThreadingHTTPServer(("0.0.0.0", PORT), MonolithHandler).serve_forever()
