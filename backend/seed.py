from pathlib import Path
import pandas as pd

from database import BASE_DIR, TABLE_COLUMNS, get_connection, init_db

CSV_PATH = BASE_DIR / "data" / "DT_KURSUS.csv"


def seed_database(force: bool = False) -> tuple[bool, int, str]:
    """
    Mengimpor data dari backend/data/DT_KURSUS.csv ke tabel DT_KURSUS.
    Secara default hanya berjalan jika tabel DT_KURSUS masih kosong agar
    perubahan yang dilakukan melalui halaman Admin tidak tertimpa saat restart.
    """
    init_db()

    if not CSV_PATH.exists():
        return False, 0, f"File CSV tidak ditemukan: {CSV_PATH}"

    with get_connection() as conn:
        existing_count = conn.execute("SELECT COUNT(*) FROM DT_KURSUS").fetchone()[0]
        if existing_count > 0 and not force:
            return (
                False,
                existing_count,
                f"Tabel DT_KURSUS sudah berisi {existing_count} data. Proses seed dilewati.",
            )

        df = pd.read_csv(CSV_PATH)

        missing_cols = [col for col in TABLE_COLUMNS if col not in df.columns]
        if missing_cols:
            raise ValueError(
                f"Kolom berikut tidak ditemukan di {CSV_PATH.name}: {', '.join(missing_cols)}"
            )

        # Normalisasi tipe data agar konsisten dengan skema SQLite
        df = df[list(TABLE_COLUMNS)].copy()
        df["id_kursus"] = df["id_kursus"].astype(str).str.strip()
        df["nama_kursus"] = df["nama_kursus"].astype(str).str.strip()
        df["platform"] = df["platform"].astype(str).str.strip()
        df["peminatan"] = df["peminatan"].astype(str).str.strip()
        df["topik"] = df["topik"].astype(str).str.strip()
        df["tipe_akses"] = df["tipe_akses"].astype(str).str.strip()
        df["harga_rp"] = pd.to_numeric(df["harga_rp"], errors="raise").astype(int)
        df["durasi_jam"] = pd.to_numeric(df["durasi_jam"], errors="raise").astype(float)
        df["rating"] = pd.to_numeric(df["rating"], errors="raise").astype(float)
        df["link_kursus"] = df["link_kursus"].astype(str).str.strip()
        df["terakhir_diperbarui"] = df["terakhir_diperbarui"].astype(str).str.strip()

        # Pastikan kursus Gratis selalu berharga 0
        df.loc[df["tipe_akses"].str.lower() == "gratis", "harga_rp"] = 0

        if force:
            conn.execute("DELETE FROM DT_KURSUS")

        placeholders = ", ".join(["?"] * len(TABLE_COLUMNS))
        insert_sql = f"INSERT INTO DT_KURSUS ({', '.join(TABLE_COLUMNS)}) VALUES ({placeholders})"

        rows = [tuple(row[col] for col in TABLE_COLUMNS) for _, row in df.iterrows()]
        conn.executemany(insert_sql, rows)
        conn.commit()

        return True, len(rows), f"Berhasil mengimpor {len(rows)} kursus dari {CSV_PATH.name}."


if __name__ == "__main__":
    import sys

    force_flag = "--force" in sys.argv
    seeded, count, message = seed_database(force=force_flag)
    print(f"[SEED] {message}")
