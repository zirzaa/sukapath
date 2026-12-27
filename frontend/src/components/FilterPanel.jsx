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
    hint: "Biaya terjangkau dengan kualitas ulasan terbaik",
  },
  {
    id: "Q2",
    label: "Singkat atau Rating Tinggi",
    hint: "Belajar lebih cepat atau utamakan rating unggulan",
  },
  {
    id: "Q3",
    label: "Murah, Singkat / Rating Tinggi",
    hint: "Hemat biaya sekaligus durasi efisien atau rating tinggi",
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

const selectClass =
  "w-full rounded-xl border border-sage-200 bg-sage-50/60 px-4 py-2.5 text-sm font-medium text-ink transition hover:border-sage-300 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/15";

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
      className="rounded-2xl border border-white/70 bg-white/[0.97] p-6 shadow-[0_14px_40px_-14px_rgba(6,31,23,0.45)] backdrop-blur-sm sm:p-8"
    >
      {/* Baris 1: Filter Dasar */}
      <div>
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink">
          <Filter className="h-4 w-4 text-brand-600" strokeWidth={2} />
          <span>Filter Dasar</span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tipe-akses"
              className="mb-2 block text-xs font-medium text-ink-secondary"
            >
              Tipe Akses
            </label>
            <select
              id="tipe-akses"
              value={filters.tipe_akses}
              onChange={(e) => updateField("tipe_akses", e.target.value)}
              className={selectClass}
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
              className="mb-2 block text-xs font-medium text-ink-secondary"
            >
              Peminatan
            </label>
            <select
              id="peminatan"
              value={filters.peminatan}
              onChange={(e) => updateField("peminatan", e.target.value)}
              className={selectClass}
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
      <div className="mt-7 border-t border-sage-100 pt-7">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Sparkles className="h-4 w-4 text-brand-600" strokeWidth={2} />
            <span>Preferensi Pencarian</span>
            <span className="text-xs font-normal text-ink-muted">
              · Rekomendasi Cepat
            </span>
          </div>
          <span className="text-xs text-ink-muted">
            Pilih satu pola pencarian atau atur secara kustom
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {PRESET_SCENARIOS.map((preset) => {
            const active = filters.scenario === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => updateField("scenario", preset.id)}
                className={`flex flex-col items-start rounded-xl border px-4 py-3.5 text-left transition-all focus:outline-none focus:ring-2 focus:ring-brand-500/20 ${
                  active
                    ? "border-brand-500 bg-brand-50 shadow-sm"
                    : "border-sage-200 bg-white hover:border-brand-300 hover:bg-sage-50/70"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={`text-sm font-semibold ${
                      active ? "text-brand-800" : "text-ink"
                    }`}
                  >
                    {preset.label}
                  </span>
                  {preset.id === "CUSTOM" && (
                    <SlidersHorizontal
                      className={`h-3.5 w-3.5 shrink-0 ${
                        active ? "text-brand-600" : "text-ink-muted"
                      }`}
                    />
                  )}
                </div>
                <span
                  className={`mt-1.5 text-xs leading-relaxed ${
                    active ? "text-brand-700/85" : "text-ink-muted"
                  }`}
                >
                  {preset.hint}
                </span>
              </button>
            );
          })}
        </div>

        {/* Panel Kustom */}
        {isCustom && (
          <div className="mt-5 rounded-xl border border-brand-200/80 bg-brand-50/50 p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-brand-900">
                Atur Kriteria Kustom
              </p>
              <div className="inline-flex items-center rounded-lg border border-brand-200 bg-white p-1 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => updateField("operator", "AND")}
                  className={`rounded-md px-3.5 py-1.5 transition ${
                    filters.operator === "AND"
                      ? "bg-brand-600 text-white"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  DAN (Cocok Semua)
                </button>
                <button
                  type="button"
                  onClick={() => updateField("operator", "OR")}
                  className={`rounded-md px-3.5 py-1.5 transition ${
                    filters.operator === "OR"
                      ? "bg-brand-600 text-white"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  ATAU (Salah Satu)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="kriteria-harga"
                  className="mb-1.5 block text-xs font-medium text-ink-secondary"
                >
                  Harga
                </label>
                <select
                  id="kriteria-harga"
                  value={filters.criteria.harga}
                  onChange={(e) => updateCriteria("harga", e.target.value)}
                  className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm font-medium text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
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
                  className="mb-1.5 block text-xs font-medium text-ink-secondary"
                >
                  Durasi
                </label>
                <select
                  id="kriteria-durasi"
                  value={filters.criteria.durasi}
                  onChange={(e) => updateCriteria("durasi", e.target.value)}
                  className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm font-medium text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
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
                  className="mb-1.5 block text-xs font-medium text-ink-secondary"
                >
                  Rating
                </label>
                <select
                  id="kriteria-rating"
                  value={filters.criteria.rating}
                  onChange={(e) => updateCriteria("rating", e.target.value)}
                  className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm font-medium text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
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
      <div className="mt-7 flex flex-col gap-3 border-t border-sage-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            <span>{loading ? "Mencari..." : "Cari Rekomendasi"}</span>
          </button>

          <button
            type="button"
            onClick={onCompare}
            disabled={comparing || loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-200 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:border-brand-300 hover:bg-brand-50 focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-60"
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
          className="inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium text-ink-secondary transition hover:bg-sage-50 hover:text-ink focus:outline-none"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Reset</span>
        </button>
      </div>
    </form>
  );
}
