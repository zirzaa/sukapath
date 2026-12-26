import React from "react";
import {
  Search,
  Scale,
  RotateCcw,
  Sparkles,
  SlidersHorizontal,
  Filter,
} from "lucide-react";

const TIPE_AKSES_OPTIONS = ["Semua", "Gratis", "Berbayar"];
const PEMINATAN_OPTIONS = [
  "Semua",
  "Sistem Cerdas",
  "RPL",
  "Sistem Informasi",
  "Jaringan",
];

const PRESET_SCENARIOS = [
  {
    id: "Q1",
    label: "Murah & Rating Tinggi",
    hint: "Fokus biaya terjangkau dengan kualitas ulasan terbaik",
  },
  {
    id: "Q2",
    label: "Singkat atau Rating Tinggi",
    hint: "Cocok untuk belajar cepat atau mengutamakan rating tinggi",
  },
  {
    id: "Q3",
    label: "Murah, Singkat / Rating Tinggi",
    hint: "Hemat biaya sekaligus durasi efisien atau rating unggulan",
  },
  {
    id: "CUSTOM",
    label: "Kustom",
    hint: "Atur sendiri kombinasi harga, durasi, dan rating",
  },
];

const HARGA_OPTIONS = [
  { value: "", label: "Abaikan" },
  { value: "MURAH", label: "Murah" },
  { value: "SEDANG", label: "Sedang" },
  { value: "MAHAL", label: "Mahal" },
];

const DURASI_OPTIONS = [
  { value: "", label: "Abaikan" },
  { value: "SINGKAT", label: "Singkat" },
  { value: "SEDANG", label: "Sedang" },
  { value: "PANJANG", label: "Panjang" },
];

const RATING_OPTIONS = [
  { value: "", label: "Abaikan" },
  { value: "CUKUP", label: "Cukup" },
  { value: "BAGUS", label: "Bagus" },
  { value: "SANGAT_BAGUS", label: "Tinggi" },
];

export default function FilterPanel({
  filters,
  onChange,
  onSearch,
  onCompare,
  onReset,
  loading,
  comparing,
}) {
  const isCustom = filters.scenario === "CUSTOM";

  const updateField = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  const updateCriteria = (key, value) => {
    onChange({
      ...filters,
      criteria: {
        ...filters.criteria,
        [key]: value,
      },
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6"
    >
      {/* Baris 1: Filter Dasar */}
      <div className="mb-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Filter className="h-3.5 w-3.5 text-brand-600" />
          <span>Filter Dasar</span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tipe-akses"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Tipe Akses
            </label>
            <select
              id="tipe-akses"
              value={filters.tipe_akses}
              onChange={(e) => updateField("tipe_akses", e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-800 transition focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              {TIPE_AKSES_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="peminatan"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Peminatan
            </label>
            <select
              id="peminatan"
              value={filters.peminatan}
              onChange={(e) => updateField("peminatan", e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-800 transition focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              {PEMINATAN_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Baris 2: Preferensi Pencarian */}
      <div className="mb-6 border-t border-slate-100 pt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-brand-600" />
            <span>Preferensi Pencarian — Rekomendasi Cepat</span>
          </div>
          <span className="text-xs text-slate-400">
            Pilih satu pola pencarian atau atur sendiri
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {PRESET_SCENARIOS.map((preset) => {
            const active = filters.scenario === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => updateField("scenario", preset.id)}
                className={`flex flex-col items-start rounded-xl border px-3.5 py-3 text-left transition-all focus:outline-none focus:ring-2 focus:ring-brand-500/30 ${
                  active
                    ? "border-brand-500 bg-brand-50/80 shadow-sm ring-1 ring-brand-500/30"
                    : "border-slate-200 bg-white hover:border-brand-300 hover:bg-slate-50/70"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={`text-sm font-bold ${
                      active ? "text-brand-800" : "text-slate-800"
                    }`}
                  >
                    {preset.label}
                  </span>
                  {preset.id === "CUSTOM" && (
                    <SlidersHorizontal
                      className={`h-3.5 w-3.5 shrink-0 ${
                        active ? "text-brand-600" : "text-slate-400"
                      }`}
                    />
                  )}
                </div>
                <span className="mt-1 text-xs leading-snug text-slate-500">
                  {preset.hint}
                </span>
              </button>
            );
          })}
        </div>

        {/* Panel Kustom */}
        {isCustom && (
          <div className="mt-4 rounded-xl border border-brand-200/70 bg-brand-50/40 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-800">
                Atur Kriteria Kustom
              </p>
              <div className="inline-flex items-center rounded-lg border border-brand-200 bg-white p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => updateField("operator", "AND")}
                  className={`rounded-md px-3 py-1 transition ${
                    filters.operator === "AND"
                      ? "bg-brand-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  DAN (Harus Cocok Semua)
                </button>
                <button
                  type="button"
                  onClick={() => updateField("operator", "OR")}
                  className={`rounded-md px-3 py-1 transition ${
                    filters.operator === "OR"
                      ? "bg-brand-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  ATAU (Salah Satu Cocok)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="kriteria-harga"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Harga
                </label>
                <select
                  id="kriteria-harga"
                  value={filters.criteria.harga}
                  onChange={(e) => updateCriteria("harga", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                >
                  {HARGA_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="kriteria-durasi"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Durasi
                </label>
                <select
                  id="kriteria-durasi"
                  value={filters.criteria.durasi}
                  onChange={(e) => updateCriteria("durasi", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                >
                  {DURASI_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="kriteria-rating"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Rating
                </label>
                <select
                  id="kriteria-rating"
                  value={filters.criteria.rating}
                  onChange={(e) => updateCriteria("rating", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                >
                  {RATING_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Baris 3: Tombol Aksi */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            <span>{loading ? "Mencari..." : "Cari Rekomendasi"}</span>
          </button>

          <button
            type="button"
            onClick={onCompare}
            disabled={comparing || loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-50/70 px-4 py-2.5 text-sm font-semibold text-brand-800 transition hover:border-brand-300 hover:bg-brand-100/70 focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Scale className="h-4 w-4" />
            <span>
              {comparing ? "Membandingkan..." : "Bandingkan Hasil Pencarian"}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Reset</span>
        </button>
      </div>
    </form>
  );
}
