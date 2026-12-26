"""
Implementasi logika Fuzzy Database Model Tahani murni (tanpa library fuzzy eksternal)
untuk Sistem Rekomendasi Kursus Online SukaPath.

Catatan:
Seluruh istilah teknis (Fuzzy, Tahani, Fire Strength, Derajat Keanggotaan μ)
hanya berada di lapisan backend ini dan tidak diekspos ke UI publik mahasiswa.
"""

from __future__ import annotations

from typing import Any

# ==============================================================================
# 1. FUNGSI KEANGGOTAAN (μ) - HARGA (harga_rp)
# ==============================================================================


def mu_harga_murah(x: float) -> float:
    """Linear Turun: 1 jika x==0; (150000-x)/150000 jika 0<x<150000; 0 jika x>=150000."""
    if x <= 0:
        return 1.0
    if 0 < x < 150000:
        return (150000 - x) / 150000.0
    return 0.0


def mu_harga_sedang(x: float) -> float:
    """Segitiga: 0 jika x<=100000 atau x>=300000; naik 100k-200k; turun 200k-300k."""
    if x <= 100000 or x >= 300000:
        return 0.0
    if 100000 < x < 200000:
        return (x - 100000) / 100000.0
    return (300000 - x) / 100000.0


def mu_harga_mahal(x: float) -> float:
    """Linear Naik: 0 jika x<=250000; (x-250000)/150000 jika 250k<x<400k; 1 jika x>=400000."""
    if x <= 250000:
        return 0.0
    if 250000 < x < 400000:
        return (x - 250000) / 150000.0
    return 1.0


# ==============================================================================
# 2. FUNGSI KEANGGOTAAN (μ) - DURASI (durasi_jam)
# ==============================================================================


def mu_durasi_singkat(x: float) -> float:
    """Linear Turun: 1 jika x<=2; (10-x)/8 jika 2<x<10; 0 jika x>=10."""
    if x <= 2:
        return 1.0
    if 2 < x < 10:
        return (10 - x) / 8.0
    return 0.0


def mu_durasi_sedang(x: float) -> float:
    """Segitiga: 0 jika x<=8 atau x>=32; naik 8-20; turun 20-32."""
    if x <= 8 or x >= 32:
        return 0.0
    if 8 < x < 20:
        return (x - 8) / 12.0
    return (32 - x) / 12.0


def mu_durasi_panjang(x: float) -> float:
    """Linear Naik: 0 jika x<=25; (x-25)/15 jika 25<x<40; 1 jika x>=40."""
    if x <= 25:
        return 0.0
    if 25 < x < 40:
        return (x - 25) / 15.0
    return 1.0


# ==============================================================================
# 3. FUNGSI KEANGGOTAAN (μ) - RATING (rating)
# ==============================================================================


def mu_rating_cukup(x: float) -> float:
    """Linear Turun: 1 jika x<=3.0; (4.0-x)/1.0 jika 3.0<x<4.0; 0 jika x>=4.0."""
    if x <= 3.0:
        return 1.0
    if 3.0 < x < 4.0:
        return (4.0 - x) / 1.0
    return 0.0


def mu_rating_bagus(x: float) -> float:
    """Segitiga: 0 jika x<=3.8 atau x>=4.7; naik 3.8-4.3; turun 4.3-4.7."""
    if x <= 3.8 or x >= 4.7:
        return 0.0
    if 3.8 < x < 4.3:
        return (x - 3.8) / 0.5
    return (4.7 - x) / 0.4


def mu_rating_sangat_bagus(x: float) -> float:
    """Linear Naik: 0 jika x<=4.5; (x-4.5)/0.4 jika 4.5<x<4.9; 1 jika x>=4.9."""
    if x <= 4.5:
        return 0.0
    if 4.5 < x < 4.9:
        return (x - 4.5) / 0.4
    return 1.0


# ==============================================================================
# 4. PEMETAAN & NORMALISASI KRITERIA
# ==============================================================================

MEMBERSHIP_FUNCS = {
    "harga": {
        "MURAH": mu_harga_murah,
        "SEDANG": mu_harga_sedang,
        "MAHAL": mu_harga_mahal,
    },
    "durasi": {
        "SINGKAT": mu_durasi_singkat,
        "SEDANG": mu_durasi_sedang,
        "PANJANG": mu_durasi_panjang,
    },
    "rating": {
        "CUKUP": mu_rating_cukup,
        "BAGUS": mu_rating_bagus,
        "SANGAT_BAGUS": mu_rating_sangat_bagus,
    },
}

# Batas tegas SQL konvensional berbasis potongan α-cut μ >= 0.5
# Digunakan pada perbandingan Filter Kaku vs Rekomendasi Fleksibel
STRICT_SQL_RULES: dict[str, dict[str, tuple[str, list[Any], str]]] = {
    "harga": {
        "MURAH": ("harga_rp <= ?", [75000], "harga_rp <= 75000"),
        "SEDANG": (
            "harga_rp >= ? AND harga_rp <= ?",
            [150000, 250000],
            "150000 <= harga_rp <= 250000",
        ),
        "MAHAL": ("harga_rp >= ?", [325000], "harga_rp >= 325000"),
    },
    "durasi": {
        "SINGKAT": ("durasi_jam <= ?", [6.0], "durasi_jam <= 6.0"),
        "SEDANG": (
            "durasi_jam >= ? AND durasi_jam <= ?",
            [14.0, 26.0],
            "14.0 <= durasi_jam <= 26.0",
        ),
        "PANJANG": ("durasi_jam >= ?", [32.5], "durasi_jam >= 32.5"),
    },
    "rating": {
        "CUKUP": ("rating <= ?", [3.5], "rating <= 3.5"),
        "BAGUS": ("rating >= ? AND rating <= ?", [4.05, 4.5], "4.05 <= rating <= 4.5"),
        "SANGAT_BAGUS": ("rating >= ?", [4.7], "rating >= 4.7"),
    },
}

DISPLAY_TERM_LABELS = {
    "harga": {"MURAH": "Murah", "SEDANG": "Sedang", "MAHAL": "Mahal"},
    "durasi": {"SINGKAT": "Singkat", "SEDANG": "Sedang", "PANJANG": "Panjang"},
    "rating": {"CUKUP": "Cukup", "BAGUS": "Bagus", "SANGAT_BAGUS": "Tinggi"},
}

TECHNICAL_TERM_LABELS = {
    "harga": {"MURAH": "MURAH", "SEDANG": "SEDANG", "MAHAL": "MAHAL"},
    "durasi": {"SINGKAT": "SINGKAT", "SEDANG": "SEDANG", "PANJANG": "PANJANG"},
    "rating": {"CUKUP": "CUKUP", "BAGUS": "BAGUS", "SANGAT_BAGUS": "SANGAT BAGUS"},
}


def normalize_term(raw: str | None) -> str | None:
    if raw is None:
        return None
    cleaned = raw.strip().upper().replace(" ", "_")
    if not cleaned or cleaned in {"NONE", "ANY", "ALL", "SEMUA", "ABAIKAN", "-"}:
        return None
    return cleaned


def compute_all_memberships(course: dict[str, Any]) -> dict[str, dict[str, float]]:
    """Menghitung seluruh derajat keanggotaan kursus (dibulatkan 4 desimal)."""
    harga = float(course["harga_rp"])
    durasi = float(course["durasi_jam"])
    rating = float(course["rating"])

    return {
        "harga": {
            "MURAH": round(mu_harga_murah(harga), 4),
            "SEDANG": round(mu_harga_sedang(harga), 4),
            "MAHAL": round(mu_harga_mahal(harga), 4),
        },
        "durasi": {
            "SINGKAT": round(mu_durasi_singkat(durasi), 4),
            "SEDANG": round(mu_durasi_sedang(durasi), 4),
            "PANJANG": round(mu_durasi_panjang(durasi), 4),
        },
        "rating": {
            "CUKUP": round(mu_rating_cukup(rating), 4),
            "BAGUS": round(mu_rating_bagus(rating), 4),
            "SANGAT_BAGUS": round(mu_rating_sangat_bagus(rating), 4),
        },
    }


def _evaluate_custom_criteria(
    memberships: dict[str, dict[str, float]],
    criteria: dict[str, str | None],
    operator: str,
) -> tuple[float, dict[str, float]]:
    active_values: list[float] = []
    mu_detail: dict[str, float] = {}

    for field in ("harga", "durasi", "rating"):
        term = normalize_term(criteria.get(field))
        if term is None:
            continue
        if term not in MEMBERSHIP_FUNCS[field]:
            raise ValueError(f"Kriteria tidak valid untuk {field}: {term}")
        value = memberships[field][term]
        active_values.append(value)
        mu_detail[field] = value

    if not active_values:
        return 1.0, {}

    op = operator.strip().upper()
    if op == "OR":
        return max(active_values), mu_detail
    return min(active_values), mu_detail


def describe_query(
    scenario: str,
    criteria: dict[str, str | None] | None = None,
    operator: str = "AND",
) -> tuple[str, str]:
    """Mengembalikan (ekspresi_teknis, label_ramah_pengguna)."""
    scen = scenario.strip().upper()
    if scen == "Q1":
        return (
            "Harga = MURAH AND Rating = SANGAT BAGUS",
            "Murah & Rating Tinggi",
        )
    if scen == "Q2":
        return (
            "Durasi = SINGKAT OR Rating = SANGAT BAGUS",
            "Singkat atau Rating Tinggi",
        )
    if scen == "Q3":
        return (
            "Harga = MURAH AND (Durasi = SINGKAT OR Rating = SANGAT BAGUS)",
            "Murah, Singkat / Rating Tinggi",
        )

    crit = criteria or {}
    op_tech = "OR" if operator.strip().upper() == "OR" else "AND"
    op_ui = "ATAU" if op_tech == "OR" else "DAN"

    tech_parts: list[str] = []
    ui_parts: list[str] = []

    field_names = {"harga": "Harga", "durasi": "Durasi", "rating": "Rating"}
    for field in ("harga", "durasi", "rating"):
        term = normalize_term(crit.get(field))
        if term and term in DISPLAY_TERM_LABELS[field]:
            tech_parts.append(f"{field_names[field]} = {TECHNICAL_TERM_LABELS[field][term]}")
            ui_parts.append(f"{field_names[field]} {DISPLAY_TERM_LABELS[field][term]}")

    if not tech_parts:
        return "Semua Kursus (Tanpa Kriteria Khusus)", "Semua Kursus"

    return f" {op_tech} ".join(tech_parts), f" {op_ui} ".join(ui_parts)


def rank_courses_fuzzy(
    courses: list[dict[str, Any]],
    scenario: str = "Q1",
    criteria: dict[str, str | None] | None = None,
    operator: str = "AND",
    show_zero: bool = False,
) -> dict[str, Any]:
    """Menghitung skor dan mengurutkan kursus secara menurun."""
    scen = scenario.strip().upper()
    if scen not in {"Q1", "Q2", "Q3", "CUSTOM"}:
        raise ValueError(f"Skenario tidak dikenali: {scenario}")

    crit = criteria or {}
    op = "OR" if operator.strip().upper() == "OR" else "AND"
    query_expression, friendly_label = describe_query(scen, crit, op)

    results: list[dict[str, Any]] = []
    for course in courses:
        memberships = compute_all_memberships(course)

        if scen == "Q1":
            mu_m = memberships["harga"]["MURAH"]
            mu_sb = memberships["rating"]["SANGAT_BAGUS"]
            fire_strength = min(mu_m, mu_sb)
            mu_detail = {"harga": mu_m, "rating": mu_sb}
        elif scen == "Q2":
            mu_s = memberships["durasi"]["SINGKAT"]
            mu_sb = memberships["rating"]["SANGAT_BAGUS"]
            fire_strength = max(mu_s, mu_sb)
            mu_detail = {"durasi": mu_s, "rating": mu_sb}
        elif scen == "Q3":
            mu_m = memberships["harga"]["MURAH"]
            mu_s = memberships["durasi"]["SINGKAT"]
            mu_sb = memberships["rating"]["SANGAT_BAGUS"]
            fire_strength = min(mu_m, max(mu_s, mu_sb))
            mu_detail = {"harga": mu_m, "durasi": mu_s, "rating": mu_sb}
        else:
            fire_strength, mu_detail = _evaluate_custom_criteria(memberships, crit, op)

        fire_strength = round(float(fire_strength), 4)
        mu_detail_rounded = {k: round(float(v), 4) for k, v in mu_detail.items()}

        if not show_zero and fire_strength <= 0:
            continue

        item = dict(course)
        item["mu_detail"] = mu_detail_rounded
        item["mu_all"] = memberships
        item["fire_strength"] = fire_strength
        results.append(item)

    # Urutkan menurun: fire_strength DESC, rating DESC, harga_rp ASC
    results.sort(
        key=lambda c: (
            -c["fire_strength"],
            -float(c["rating"]),
            int(c["harga_rp"]),
        )
    )

    for idx, item in enumerate(results, start=1):
        item["rank"] = idx

    return {
        "scenario": scen,
        "query_expression": query_expression,
        "friendly_label": friendly_label,
        "total_matched": sum(1 for item in results if item["fire_strength"] > 0),
        "total_returned": len(results),
        "results": results,
    }


def build_strict_sql_where(
    tipe_akses: str | None = None,
    peminatan: str | None = None,
    scenario: str = "Q1",
    criteria: dict[str, str | None] | None = None,
    operator: str = "AND",
) -> tuple[str, list[Any], str]:
    """
    Menyusun klausa WHERE SQL konvensional (kaku) yang setara dengan skenario aktif
    menggunakan batas tengah (α-cut μ >= 0.5) dari masing-masing kriteria.
    """
    base_clauses: list[str] = []
    display_clauses: list[str] = []
    params: list[Any] = []

    if tipe_akses and tipe_akses.strip().lower() != "semua":
        base_clauses.append("tipe_akses = ?")
        params.append(tipe_akses.strip())
        display_clauses.append(f"tipe_akses = '{tipe_akses.strip()}'")

    if peminatan and peminatan.strip().lower() != "semua":
        base_clauses.append("peminatan = ?")
        params.append(peminatan.strip())
        display_clauses.append(f"peminatan = '{peminatan.strip()}'")

    scen = scenario.strip().upper()
    if scen == "Q1":
        h_sql, h_p, h_disp = STRICT_SQL_RULES["harga"]["MURAH"]
        r_sql, r_p, r_disp = STRICT_SQL_RULES["rating"]["SANGAT_BAGUS"]
        base_clauses.append(f"({h_sql} AND {r_sql})")
        params.extend(h_p + r_p)
        display_clauses.append(f"({h_disp} AND {r_disp})")
    elif scen == "Q2":
        d_sql, d_p, d_disp = STRICT_SQL_RULES["durasi"]["SINGKAT"]
        r_sql, r_p, r_disp = STRICT_SQL_RULES["rating"]["SANGAT_BAGUS"]
        base_clauses.append(f"({d_sql} OR {r_sql})")
        params.extend(d_p + r_p)
        display_clauses.append(f"({d_disp} OR {r_disp})")
    elif scen == "Q3":
        h_sql, h_p, h_disp = STRICT_SQL_RULES["harga"]["MURAH"]
        d_sql, d_p, d_disp = STRICT_SQL_RULES["durasi"]["SINGKAT"]
        r_sql, r_p, r_disp = STRICT_SQL_RULES["rating"]["SANGAT_BAGUS"]
        base_clauses.append(f"({h_sql} AND ({d_sql} OR {r_sql}))")
        params.extend(h_p + d_p + r_p)
        display_clauses.append(f"({h_disp} AND ({d_disp} OR {r_disp}))")
    else:
        crit = criteria or {}
        op = "OR" if operator.strip().upper() == "OR" else "AND"
        sub_sql: list[str] = []
        sub_disp: list[str] = []
        for field in ("harga", "durasi", "rating"):
            term = normalize_term(crit.get(field))
            if term is None:
                continue
            rule = STRICT_SQL_RULES[field].get(term)
            if rule is None:
                raise ValueError(f"Kriteria tidak valid untuk {field}: {term}")
            f_sql, f_p, f_disp = rule
            sub_sql.append(f"({f_sql})")
            params.extend(f_p)
            sub_disp.append(f"({f_disp})")

        if sub_sql:
            joiner = f" {op} "
            base_clauses.append("(" + joiner.join(sub_sql) + ")")
            display_clauses.append("(" + joiner.join(sub_disp) + ")")

    where_sql = " WHERE " + " AND ".join(base_clauses) if base_clauses else ""
    sql_display = "SELECT * FROM DT_KURSUS" + (
        " WHERE " + " AND ".join(display_clauses) if display_clauses else ""
    )
    return where_sql, params, sql_display
