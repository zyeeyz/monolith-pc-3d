#!/usr/bin/env python3
"""
MONOLITH SYSTEMS — Lightweight Backend Server (SQLite + REST API + Static Files)
Run: python server.py
URL: http://localhost:8080
"""

import json
import os
import sqlite3
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "monolith.db")
PORT = int(os.environ.get("PORT", "8080"))


def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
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
    conn.commit()
    conn.close()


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
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > 200_000:
            return {}
        raw = self.rfile.read(length)
        try:
            return json.loads(raw.decode("utf-8"))
        except Exception:
            return {}

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/health":
            return self._send_json({"ok": True, "engine": "SQLite3", "service": "MONOLITH Backend"})

        if parsed.path == "/api/profile":
            qs = parse_qs(parsed.query)
            uid = (qs.get("id") or ["default"])[0][:64]
            conn = sqlite3.connect(DB_PATH)
            c = conn.cursor()
            c.execute(
                "SELECT nickname, balance, earned_total, owned_json, build_json, rgb_key, oc_level FROM profiles WHERE user_id = ?",
                (uid,),
            )
            row = c.fetchone()
            conn.close()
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
            conn = sqlite3.connect(DB_PATH)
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
            conn.close()
            return self._send_json({"ok": True, "items": rows})

        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        data = self._read_json()

        if parsed.path == "/api/profile":
            uid = str(data.get("userId") or "default")[:64]
            nickname = str(data.get("nickname") or "Инженер")[:32]
            balance = float(data.get("balance", 25000))
            earned = float(data.get("earnedTotal", 0))
            owned = json.dumps(data.get("owned") or {}, ensure_ascii=False)
            build = json.dumps(data.get("build") or {}, ensure_ascii=False)
            rgb_key = str(data.get("rgbKey") or "gold")[:24]
            oc_level = int(data.get("ocLevel", 0))
            now = int(time.time())
            conn = sqlite3.connect(DB_PATH)
            c = conn.cursor()
            c.execute(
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
            conn.commit()
            conn.close()
            return self._send_json({"ok": True})

        if parsed.path == "/api/reset":
            uid = str(data.get("userId") or "default")[:64]
            conn = sqlite3.connect(DB_PATH)
            conn.execute("DELETE FROM profiles WHERE user_id = ?", (uid,))
            conn.commit()
            conn.close()
            return self._send_json({"ok": True})

        if parsed.path == "/api/leaderboard":
            nickname = str(data.get("nickname") or "Инженер").strip()[:28] or "Инженер"
            cpu = str(data.get("cpu") or "")[:64]
            gpu = str(data.get("gpu") or "")[:64]
            score = int(data.get("score") or 0)
            tier = str(data.get("tier") or "BASE C")[:24]
            price = int(data.get("price") or 0)
            if score <= 0:
                return self._send_json({"ok": False, "error": "Invalid score"}, status=400)
            conn = sqlite3.connect(DB_PATH)
            conn.execute(
                "INSERT INTO leaderboard (nickname, cpu_name, gpu_name, score, tier, price, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (nickname, cpu, gpu, score, tier, price, int(time.time())),
            )
            conn.commit()
            conn.close()
            return self._send_json({"ok": True})

        return self._send_json({"error": "Not found"}, status=404)

    def log_message(self, format, *args):
        pass


if __name__ == "__main__":
    init_db()
    print(f"MONOLITH SYSTEMS Backend running on http://localhost:{PORT} (SQLite: {DB_PATH})")
    ThreadingHTTPServer(("0.0.0.0", PORT), MonolithHandler).serve_forever()
