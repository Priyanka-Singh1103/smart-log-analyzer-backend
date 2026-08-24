from flask import Flask, render_template, request, jsonify
import sqlite3
import csv
import io

from detector import detect_anomaly

app = Flask(__name__)

DATABASE = "database.db"


def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():

    conn = get_db()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS logs (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            timestamp TEXT NOT NULL,

            source TEXT NOT NULL,

            event_type TEXT NOT NULL,

            severity TEXT,

            status INTEGER,

            message TEXT,

            is_anomaly INTEGER DEFAULT 0,

            anomaly_score INTEGER DEFAULT 0,

            anomaly_reason TEXT,

            ai_explanation TEXT,

            root_cause TEXT,

            next_step TEXT
        )
    """)

    conn.commit()
    conn.close()


@app.route("/")
def index():

    return render_template("index.html")


@app.route("/api/logs")
def get_logs():

    conn = get_db()

    logs = conn.execute(
        "SELECT * FROM logs ORDER BY id DESC"
    ).fetchall()

    conn.close()

    return jsonify([dict(log) for log in logs])


@app.route("/api/stats")
def stats():

    conn = get_db()

    total = conn.execute(
        "SELECT COUNT(*) FROM logs"
    ).fetchone()[0]

    anomalies = conn.execute(
        "SELECT COUNT(*) FROM logs WHERE is_anomaly = 1"
    ).fetchone()[0]

    critical = conn.execute(
        "SELECT COUNT(*) FROM logs WHERE severity = 'CRITICAL'"
    ).fetchone()[0]

    normal = total - anomalies

    conn.close()

    return jsonify({
        "total": total,
        "normal": normal,
        "anomalies": anomalies,
        "critical": critical
    })


init_db()


if __name__ == "__main__":
    app.run(debug=True)