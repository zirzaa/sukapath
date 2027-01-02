# SukaPath — Sistem Rekomendasi Kursus Online

Aplikasi web full-stack **SukaPath** untuk membantu mahasiswa Informatika UIN Sunan Kalijaga menemukan kursus online yang paling sesuai dengan peminatan, anggaran, durasi belajar, dan rating kursus lintas platform (**Udemy**, **Coursera**, dan **Skill Academy**).

> **Catatan Arsitektur:** Seluruh perhitungan rekomendasi berbasis *Fuzzy Database Model Tahani* dijalankan sepenuhnya di backend (`backend/fuzzy_tahani.py`). Antarmuka publik yang dilihat mahasiswa menggunakan bahasa produk yang ramah pengguna seperti **Skor Kecocokan**, **Preferensi Pencarian**, **Rekomendasi Cepat**, dan **Bandingkan Hasil Pencarian**.

---

## Struktur Proyek

```text
sukapath/
├── backend/
│   ├── data/
│   │   └── DT_KURSUS.csv        # Template + 15 data dummy awal
│   ├── database.py              # Koneksi SQLite & skema tabel DT_KURSUS
│   ├── seed.py                  # Impor DT_KURSUS.csv -> database.db (jika tabel kosong)
│   ├── fuzzy_tahani.py          # Fungsi keanggotaan μ, operator MIN/MAX, perangkingan
│   ├── main.py                  # REST API FastAPI (publik, compare, admin CRUD)
│   ├── requirements.txt         # Daftar dependensi Python
│   └── .env.example             # Template environment variable admin
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx       # Header & navigasi Admin
│   │   │   ├── FilterPanel.jsx  # Filter dasar, preset Q1/Q2/Q3 & mode Kustom
│   │   │   ├── ResultTable.jsx  # Tabel/kartu peringkat & Skor Kecocokan
│   │   │   ├── CompareModal.jsx # Perbandingan Filter Kaku vs Fleksibel
│   │   │   └── AdminPage.jsx    # Login Admin & CRUD DT_KURSUS
│   │   ├── services/
│   │   │   └── api.js           # Integrasi REST API via VITE_API_URL
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── .env.example
├── .gitignore
└── README.md
```

---

## 1. Menjalankan Backend (FastAPI + SQLite)

Pastikan Python **3.10+** sudah terpasang.

### Langkah-langkah

```bash
cd backend
```

1. *(Disarankan)* Buat dan aktifkan virtual environment:
   - **Windows (PowerShell):**
     ```powershell
     python -m venv venv
     .\venv\Scripts\Activate.ps1
     ```
   - **macOS / Linux:**
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

2. Instal dependensi Python:
   ```bash
   pip install -r requirements.txt
   ```

3. Salin file `.env.example` menjadi `.env` lalu sesuaikan kredensial admin bila perlu:
   - **Windows (PowerShell):**
     ```powershell
     Copy-Item .env.example .env
     ```
   - **macOS / Linux:**
     ```bash
     cp .env.example .env
     ```
   *(Default jika `.env` tidak dibuat: username `admin`, password `admin123`.)*

4. Jalankan seeding awal dari `data/DT_KURSUS.csv` ke `database.db`:
   ```bash
   python seed.py
   ```
   Skrip ini hanya memasukkan CSV jika tabel `DT_KURSUS` masih kosong, sehingga perubahan data lewat halaman Admin tidak akan tertimpa saat server restart.

5. Jalankan server FastAPI:
   ```bash
   uvicorn main:app --reload --port 8000
   ```

Backend aktif di:
- API Base URL: `http://localhost:8000`
- Dokumentasi Interaktif (Swagger): `http://localhost:8000/docs`

---

## 2. Menjalankan Frontend (React + Vite + Tailwind CSS)

Pastikan Node.js **18+** dan `npm` sudah terpasang.

### Langkah-langkah

Buka terminal baru:

```bash
cd frontend
```

1. Salin file `.env.example` menjadi `.env`:
   - **Windows (PowerShell):**
     ```powershell
     Copy-Item .env.example .env
     ```
   - **macOS / Linux:**
     ```bash
     cp .env.example .env
     ```
   Isi default `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:8000
   ```

2. Instal dependensi Node:
   ```bash
   npm install
   ```

3. Jalankan server pengembangan Vite:
   ```bash
   npm run dev
   ```

4. Buka browser ke `http://localhost:5173`.

Untuk build produksi:
```bash
npm run build
```

---

## 3. Cara Mengganti `DT_KURSUS.csv` dengan 120 Data Asli

1. Siapkan file CSV baru dengan header persis seperti template berikut (UTF-8, dipisahkan koma):
   ```csv
   id_kursus,nama_kursus,platform,peminatan,topik,tipe_akses,harga_rp,durasi_jam,rating,link_kursus,terakhir_diperbarui
   ```
2. Pastikan setiap kolom mengikuti aturan skema:
   - `id_kursus`: Unik, format `KRS-001` s.d. `KRS-120`
   - `platform`: Salah satu dari `Udemy`, `Coursera`, `Skill Academy`
   - `peminatan`: Salah satu dari `Sistem Cerdas`, `RPL`, `Sistem Informasi`, `Jaringan`
   - `topik`: Topik inti lintas 4 peminatan (contoh: *Machine Learning*, *Deep Learning*, *Natural Language Processing*, *Computer Vision*, *Pengembangan Web*, *DevOps & CI/CD*, *Basis Data*, *Keamanan Jaringan*, dll.)
   - `tipe_akses`: `Gratis` atau `Berbayar`
   - `harga_rp`: Bilangan bulat Rupiah tanpa titik/Rp (`0` jika `Gratis`)
   - `durasi_jam`: Angka jam desimal dengan titik (contoh: `1.5`, `12.0`)
   - `rating`: Angka skala `1.0` sampai `5.0`
   - `link_kursus`: URL lengkap diawali `https://` atau `http://`
   - `terakhir_diperbarui`: Format `YYYY-MM-DD` (contoh: `2026-12-26`)
3. Timpa file `backend/data/DT_KURSUS.csv` dengan file 120 data asli tersebut.
4. Impor ulang ke SQLite dengan salah satu cara berikut:
   - **Cara A (hapus database lama):**
     Hapus `backend/database.db`, lalu jalankan:
     ```bash
     cd backend
     python seed.py
     ```
   - **Cara B (timpa langsung dengan flag `--force`):**
     ```bash
     cd backend
     python seed.py --force
     ```
5. Jalankan ulang (atau refresh) backend & frontend untuk melihat seluruh 120 kursus.

---

## 4. Ringkasan Endpoint API

| Method | Endpoint | Akses | Deskripsi |
| ------ | -------- | ----- | --------- |
| `GET` | `/api/health` | Publik | Cek status server & jumlah kursus |
| `GET` | `/api/courses` | Publik | Ambil semua kursus (filter opsional `tipe_akses`, `peminatan`) |
| `POST` | `/api/search/fuzzy` | Publik | Pencarian fleksibel & perangkingan (`Q1`, `Q2`, `Q3`, `CUSTOM`) |
| `POST` | `/api/search/compare` | Publik | Bandingkan hasil Filter Kaku (SQL) vs Rekomendasi Fleksibel |
| `POST` | `/api/admin/login` | Publik | Login admin menggunakan `ADMIN_USER` & `ADMIN_PASS` |
| `GET` | `/api/admin/verify` | Admin | Validasi token admin aktif |
| `POST` | `/api/courses` | Admin | Tambah kursus baru |
| `PUT` | `/api/courses/{id_kursus}` | Admin | Perbarui data kursus |
| `DELETE` | `/api/courses/{id_kursus}` | Admin | Hapus data kursus |

---

## 5. Skenario Pengujian Cepat

| Kode | Label UI | Ekspresi Backend |
| ---- | -------- | ---------------- |
| `Q1` | Murah & Rating Tinggi | `min(μ_Murah, μ_SangatBagus)` |
| `Q2` | Singkat atau Rating Tinggi | `max(μ_Singkat, μ_SangatBagus)` |
| `Q3` | Murah, Singkat / Rating Tinggi | `min(μ_Murah, max(μ_Singkat, μ_SangatBagus))` |
| `CUSTOM` | Kustom | Kombinasi pilihan `Harga` / `Durasi` / `Rating` dengan `DAN` (`min`) atau `ATAU` (`max`) |



## 6. Akses Online Aplikasi

Akses Aplikasi di sini!
backend: https://zirzaa.pythonanywhere.com/ // https://zirzaa.pythonanywhere.com/docs
front end: https://sukapath.vercel.app/

akses: https://sukapath.vercel.app/