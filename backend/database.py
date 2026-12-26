import os
import sqlite3
from pathlib import Path
from typing import Iterator

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_DB_PATH = BASE_DIR / "database.db"
DB_PATH = Path(os.getenv("DATABASE_PATH", str(DEFAULT_DB_PATH)))

SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS DT_KURSUS (
    id_kursus TEXT PRIMARY KEY,
    nama_kursus TEXT NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('Udemy', 'Coursera', 'Skill Academy')),
    peminatan TEXT NOT NULL CHECK (peminatan IN ('Sistem Cerdas', 'RPL', 'Sistem Informasi', 'Jaringan')),
    topik TEXT NOT NULL,
    tipe_akses TEXT NOT NULL CHECK (tipe_akses IN ('Gratis', 'Berbayar')),
    harga_rp INTEGER NOT NULL CHECK (harga_rp >= 0),
    durasi_jam REAL NOT NULL CHECK (durasi_jam >= 0),
    rating REAL NOT NULL CHECK (rating >= 1.0 AND rating <= 5.0),
    link_kursus TEXT NOT NULL,
    terakhir_diperbarui TEXT NOT NULL
);
"""

TABLE_COLUMNS = (
    "id_kursus",
    "nama_kursus",
    "platform",
    "peminatan",
    "topik",
    "tipe_akses",
    "harga_rp",
    "durasi_jam",
    "rating",
    "link_kursus",
    "terakhir_diperbarui",
)


def get_connection() -> sqlite3.Connection:
    """Membuka koneksi SQLite dengan row_factory berbasis dict-like Row."""
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db() -> None:
    """Membuat tabel DT_KURSUS jika belum ada."""
    with get_connection() as conn:
        conn.executescript(SCHEMA_SQL)
        conn.commit()


def get_db() -> Iterator[sqlite3.Connection]:
    """Dependency FastAPI untuk mengelola siklus hidup koneksi database."""
    conn = get_connection()
    try:
        yield conn
    finally:
        conn.close()


def fetch_courses(
    conn: sqlite3.Connection,
    tipe_akses: str | None = None,
    peminatan: str | None = None,
) -> list[dict]:
    """Mengambil daftar kursus dari tabel DT_KURSUS dengan filter tegas opsional."""
    clauses: list[str] = []
    params: list[object] = []

    if tipe_akses and tipe_akses.strip().lower() != "semua":
        clauses.append("tipe_akses = ?")
        params.append(tipe_akses.strip())

    if peminatan and peminatan.strip().lower() != "semua":
        clauses.append("peminatan = ?")
        params.append(peminatan.strip())

    sql = f"SELECT {', '.join(TABLE_COLUMNS)} FROM DT_KURSUS"
    if clauses:
        sql += " WHERE " + " AND ".join(clauses)
    sql += " ORDER BY id_kursus ASC"

    rows = conn.execute(sql, params).fetchall()
    return [dict(row) for row in rows]
