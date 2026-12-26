from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import time
from contextlib import asynccontextmanager
from datetime import date
from typing import Any, Literal

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

from database import TABLE_COLUMNS, fetch_courses, get_db, init_db
from fuzzy_tahani import build_strict_sql_where, rank_courses_fuzzy
from seed import seed_database

load_dotenv()

ADMIN_USER = os.getenv("ADMIN_USER", "admin")
ADMIN_PASS = os.getenv("ADMIN_PASS", "admin123")
ADMIN_SECRET_KEY = os.getenv("ADMIN_SECRET_KEY", "sukapath-dev-secret-change-in-production")
TOKEN_TTL_SECONDS = 60 * 60 * 12  # 12 jam

ALLOWED_PLATFORMS = ("Udemy", "Coursera", "Skill Academy")
ALLOWED_PEMINATAN = ("Sistem Cerdas", "RPL", "Sistem Informasi", "Jaringan")
ALLOWED_TIPE_AKSES = ("Gratis", "Berbayar")


# ==============================================================================
# AUTENTIKASI TOKEN ADMIN SEDERHANA (HMAC-SHA256 STATELESS)
# ==============================================================================


def _b64_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _b64_decode(encoded: str) -> bytes:
    padding = "=" * (-len(encoded) % 4)
    return base64.urlsafe_b64decode(encoded + padding)


def create_admin_token(username: str) -> str:
    payload = {
        "sub": username,
        "role": "admin",
        "exp": int(time.time()) + TOKEN_TTL_SECONDS,
        "nonce": secrets.token_hex(8),
    }
    payload_bytes = json.dumps(payload, separators=(",", ":")).encode("utf-8")
    payload_b64 = _b64_encode(payload_bytes)
    signature = hmac.new(
        ADMIN_SECRET_KEY.encode("utf-8"),
        payload_b64.encode("ascii"),
        hashlib.sha256,
    ).digest()
    return f"{payload_b64}.{_b64_encode(signature)}"


def verify_admin_token(authorization: str | None = Header(default=None)) -> str:
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token autentikasi admin diperlukan.",
        )

    parts = authorization.strip().split(" ", 1)
    if len(parts) == 2 and parts[0].lower() == "bearer":
        token = parts[1].strip()
    else:
        token = authorization.strip()

    token_parts = token.split(".")
    if len(token_parts) != 2:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Format token tidak valid.",
        )

    payload_b64, sig_b64 = token_parts
    expected_sig = _b64_encode(
        hmac.new(
            ADMIN_SECRET_KEY.encode("utf-8"),
            payload_b64.encode("ascii"),
            hashlib.sha256,
        ).digest()
    )
    if not hmac.compare_digest(sig_b64, expected_sig):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token admin tidak valid.",
        )

    try:
        payload = json.loads(_b64_decode(payload_b64).decode("utf-8"))
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Isi token tidak dapat dibaca.",
        ) from exc

    if int(payload.get("exp", 0)) < int(time.time()):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sesi admin telah berakhir. Silakan login kembali.",
        )

    return str(payload.get("sub", "admin"))


# ==============================================================================
# SKEMA PYDANTIC
# ==============================================================================


class CriteriaInput(BaseModel):
    harga: str | None = None
    durasi: str | None = None
    rating: str | None = None


class FuzzySearchRequest(BaseModel):
    tipe_akses: str | None = "Semua"
    peminatan: str | None = "Semua"
    scenario: Literal["Q1", "Q2", "Q3", "CUSTOM"] = "Q1"
    criteria: CriteriaInput | None = None
    operator: Literal["AND", "OR"] = "AND"
    show_zero: bool = False


class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1)
    password: str = Field(..., min_length=1)


class CoursePayload(BaseModel):
    id_kursus: str | None = Field(default=None, max_length=20)
    nama_kursus: str = Field(..., min_length=2, max_length=200)
    platform: Literal["Udemy", "Coursera", "Skill Academy"]
    peminatan: Literal["Sistem Cerdas", "RPL", "Sistem Informasi", "Jaringan"]
    topik: str = Field(..., min_length=2, max_length=100)
    tipe_akses: Literal["Gratis", "Berbayar"]
    harga_rp: int = Field(default=0, ge=0)
    durasi_jam: float = Field(..., ge=0.1, le=1000.0)
    rating: float = Field(..., ge=1.0, le=5.0)
    link_kursus: str = Field(..., min_length=5, max_length=500)
    terakhir_diperbarui: str | None = None

    @field_validator("nama_kursus", "topik", "link_kursus")
    @classmethod
    def strip_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Kolom tidak boleh kosong.")
        return cleaned

    @field_validator("link_kursus")
    @classmethod
    def validate_url(cls, value: str) -> str:
        if not (value.startswith("http://") or value.startswith("https://")):
            raise ValueError("Link kursus harus diawali dengan http:// atau https://")
        return value

    @field_validator("terakhir_diperbarui")
    @classmethod
    def validate_date(cls, value: str | None) -> str | None:
        if value is None or not value.strip():
            return None
        cleaned = value.strip()
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", cleaned):
            raise ValueError("Format terakhir_diperbarui harus YYYY-MM-DD.")
        return cleaned


def _generate_next_course_id(conn: sqlite3.Connection) -> str:
    rows = conn.execute("SELECT id_kursus FROM DT_KURSUS").fetchall()
    max_num = 0
    for row in rows:
        match = re.fullmatch(r"KRS-(\d+)", str(row["id_kursus"]).strip().upper())
        if match:
            max_num = max(max_num, int(match.group(1)))
    return f"KRS-{max_num + 1:03d}"


# ==============================================================================
# INISIALISASI APLIKASI FASTAPI
# ==============================================================================


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    seeded, count, message = seed_database(force=False)
    print(f"[STARTUP] {message}")
    yield


app = FastAPI(
    title="SukaPath API",
    description="REST API Sistem Rekomendasi Kursus Online untuk mahasiswa Informatika UIN Sunan Kalijaga.",
    version="1.0.0",
    lifespan=lifespan,
)

raw_origins = os.getenv("CORS_ORIGINS", "*").strip()
if raw_origins == "*":
    allow_origins = ["*"]
    allow_credentials = False
else:
    allow_origins = [o.strip() for o in raw_origins.split(",") if o.strip()]
    allow_credentials = True

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=allow_credentials,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==============================================================================
# ENDPOINT PUBLIK
# ==============================================================================


@app.get("/")
def root() -> dict[str, str]:
    return {
        "app": "SukaPath",
        "description": "Sistem Rekomendasi Kursus Online",
        "docs": "/docs",
    }


@app.get("/api/health")
def health_check(conn: sqlite3.Connection = Depends(get_db)) -> dict[str, Any]:
    total = conn.execute("SELECT COUNT(*) FROM DT_KURSUS").fetchone()[0]
    return {"status": "ok", "total_courses": total}


@app.get("/api/courses")
def list_courses(
    tipe_akses: str | None = Query(default=None),
    peminatan: str | None = Query(default=None),
    conn: sqlite3.Connection = Depends(get_db),
) -> dict[str, Any]:
    courses = fetch_courses(conn, tipe_akses=tipe_akses, peminatan=peminatan)
    return {"total": len(courses), "courses": courses}


@app.post("/api/search/fuzzy")
def search_fuzzy(
    payload: FuzzySearchRequest,
    conn: sqlite3.Connection = Depends(get_db),
) -> dict[str, Any]:
    courses = fetch_courses(
        conn,
        tipe_akses=payload.tipe_akses,
        peminatan=payload.peminatan,
    )
    criteria_dict = payload.criteria.model_dump() if payload.criteria else None
    try:
        result = rank_courses_fuzzy(
            courses=courses,
            scenario=payload.scenario,
            criteria=criteria_dict,
            operator=payload.operator,
            show_zero=payload.show_zero,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    return result


@app.post("/api/search/compare")
def search_compare(
    payload: FuzzySearchRequest,
    conn: sqlite3.Connection = Depends(get_db),
) -> dict[str, Any]:
    criteria_dict = payload.criteria.model_dump() if payload.criteria else None

    # 1. Pencarian Fleksibel (selalu ambil yang skor > 0 untuk perbandingan adil)
    filtered_courses = fetch_courses(
        conn,
        tipe_akses=payload.tipe_akses,
        peminatan=payload.peminatan,
    )
    try:
        flexible_output = rank_courses_fuzzy(
            courses=filtered_courses,
            scenario=payload.scenario,
            criteria=criteria_dict,
            operator=payload.operator,
            show_zero=False,
        )
        where_sql, params, sql_display = build_strict_sql_where(
            tipe_akses=payload.tipe_akses,
            peminatan=payload.peminatan,
            scenario=payload.scenario,
            criteria=criteria_dict,
            operator=payload.operator,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    # 2. Pencarian Kaku (SQL WHERE Konvensional)
    sql = (
        f"SELECT {', '.join(TABLE_COLUMNS)} FROM DT_KURSUS"
        f"{where_sql} ORDER BY rating DESC, harga_rp ASC"
    )
    sql_rows = conn.execute(sql, params).fetchall()
    sql_results = [dict(row) for row in sql_rows]

    sql_ids = {row["id_kursus"] for row in sql_results}
    flexible_results = flexible_output["results"]
    only_in_flexible = [
        course for course in flexible_results if course["id_kursus"] not in sql_ids
    ]

    return {
        "scenario": flexible_output["scenario"],
        "query_expression": flexible_output["query_expression"],
        "friendly_label": flexible_output["friendly_label"],
        "sql_query": sql_display,
        "sql_count": len(sql_results),
        "flexible_count": len(flexible_results),
        "only_in_flexible_count": len(only_in_flexible),
        "sql_results": sql_results,
        "flexible_results": flexible_results,
        "only_in_flexible": only_in_flexible,
    }


# ==============================================================================
# ENDPOINT ADMIN (LOGIN & CRUD)
# ==============================================================================


@app.post("/api/admin/login")
def admin_login(payload: LoginRequest) -> dict[str, Any]:
    valid_user = hmac.compare_digest(payload.username.strip(), ADMIN_USER)
    valid_pass = hmac.compare_digest(payload.password, ADMIN_PASS)
    if not (valid_user and valid_pass):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Username atau password admin tidak sesuai.",
        )

    token = create_admin_token(ADMIN_USER)
    return {
        "access_token": token,
        "token_type": "bearer",
        "username": ADMIN_USER,
        "expires_in": TOKEN_TTL_SECONDS,
    }


@app.get("/api/admin/verify")
def admin_verify(current_admin: str = Depends(verify_admin_token)) -> dict[str, Any]:
    return {"valid": True, "username": current_admin}


@app.post("/api/courses", status_code=status.HTTP_201_CREATED)
def create_course(
    payload: CoursePayload,
    _: str = Depends(verify_admin_token),
    conn: sqlite3.Connection = Depends(get_db),
) -> dict[str, Any]:
    course_id = (
        payload.id_kursus.strip().upper()
        if payload.id_kursus and payload.id_kursus.strip()
        else _generate_next_course_id(conn)
    )
    if not re.fullmatch(r"KRS-\d{3,}", course_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Format id_kursus harus seperti KRS-001.",
        )

    harga_rp = 0 if payload.tipe_akses == "Gratis" else int(payload.harga_rp)
    updated_at = payload.terakhir_diperbarui or date.today().isoformat()

    existing = conn.execute(
        "SELECT 1 FROM DT_KURSUS WHERE id_kursus = ?", (course_id,)
    ).fetchone()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Kursus dengan ID {course_id} sudah ada.",
        )

    record = (
        course_id,
        payload.nama_kursus,
        payload.platform,
        payload.peminatan,
        payload.topik,
        payload.tipe_akses,
        harga_rp,
        round(float(payload.durasi_jam), 2),
        round(float(payload.rating), 2),
        payload.link_kursus,
        updated_at,
    )
    placeholders = ", ".join(["?"] * len(TABLE_COLUMNS))
    conn.execute(
        f"INSERT INTO DT_KURSUS ({', '.join(TABLE_COLUMNS)}) VALUES ({placeholders})",
        record,
    )
    conn.commit()

    created = dict(
        conn.execute(
            f"SELECT {', '.join(TABLE_COLUMNS)} FROM DT_KURSUS WHERE id_kursus = ?",
            (course_id,),
        ).fetchone()
    )
    return {"message": "Kursus berhasil ditambahkan.", "course": created}


@app.put("/api/courses/{id_kursus}")
def update_course(
    id_kursus: str,
    payload: CoursePayload,
    _: str = Depends(verify_admin_token),
    conn: sqlite3.Connection = Depends(get_db),
) -> dict[str, Any]:
    target_id = id_kursus.strip().upper()
    existing = conn.execute(
        "SELECT 1 FROM DT_KURSUS WHERE id_kursus = ?", (target_id,)
    ).fetchone()
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Kursus dengan ID {target_id} tidak ditemukan.",
        )

    harga_rp = 0 if payload.tipe_akses == "Gratis" else int(payload.harga_rp)
    updated_at = payload.terakhir_diperbarui or date.today().isoformat()

    conn.execute(
        """
        UPDATE DT_KURSUS
        SET nama_kursus = ?,
            platform = ?,
            peminatan = ?,
            topik = ?,
            tipe_akses = ?,
            harga_rp = ?,
            durasi_jam = ?,
            rating = ?,
            link_kursus = ?,
            terakhir_diperbarui = ?
        WHERE id_kursus = ?
        """,
        (
            payload.nama_kursus,
            payload.platform,
            payload.peminatan,
            payload.topik,
            payload.tipe_akses,
            harga_rp,
            round(float(payload.durasi_jam), 2),
            round(float(payload.rating), 2),
            payload.link_kursus,
            updated_at,
            target_id,
        ),
    )
    conn.commit()

    updated = dict(
        conn.execute(
            f"SELECT {', '.join(TABLE_COLUMNS)} FROM DT_KURSUS WHERE id_kursus = ?",
            (target_id,),
        ).fetchone()
    )
    return {"message": "Data kursus berhasil diperbarui.", "course": updated}


@app.delete("/api/courses/{id_kursus}")
def delete_course(
    id_kursus: str,
    _: str = Depends(verify_admin_token),
    conn: sqlite3.Connection = Depends(get_db),
) -> dict[str, Any]:
    target_id = id_kursus.strip().upper()
    cursor = conn.execute("DELETE FROM DT_KURSUS WHERE id_kursus = ?", (target_id,))
    conn.commit()
    if cursor.rowcount == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Kursus dengan ID {target_id} tidak ditemukan.",
        )
    return {"message": f"Kursus {target_id} berhasil dihapus.", "id_kursus": target_id}
