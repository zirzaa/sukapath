import React, { useEffect } from "react";
import {
  X,
  Scale,
  Star,
  Clock,
  Sparkles,
  Database,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { formatRupiah, scoreToPercent } from "../services/api";

export default function CompareModal({ isOpen, data, loading, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const onlyInFlexibleIds = new Set(
    (data?.only_in_flexible || []).map((c) => c.id_kursus)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
    >
      <div
        className="custom-scrollbar relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="compare-modal-title"
                className="text-lg font-extrabold text-slate-900"
              >
                Perbandingan Hasil Pencarian
              </h2>
              <p className="text-xs text-slate-500">
                Filter Kaku (SQL Standar) vs Rekomendasi Fleksibel SukaPath
                {data?.friendly_label ? (
                  <>
                    {" "}
                    — Preferensi{" "}
                    <span className="font-semibold text-slate-700">
                      “{data.friendly_label}”
                    </span>
                  </>
                ) : null}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup perbandingan"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Isi Modal */}
        <div className="custom-scrollbar flex-1 overflow-y-auto p-5 sm:p-6">
          {loading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
            </div>
          ) : !data ? (
            <p className="py-12 text-center text-sm text-slate-500">
              Data perbandingan tidak tersedia.
            </p>
          ) : (
            <div className="space-y-5">
              {/* Ringkasan Angka */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Database className="h-3.5 w-3.5" />
                    <span>Filter Kaku (SQL Standar)</span>
                  </div>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">
                    {data.sql_count}{" "}
                    <span className="text-sm font-medium text-slate-500">
                      kursus
                    </span>
                  </p>
                </div>

                <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-700">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Rekomendasi Fleksibel</span>
                  </div>
                  <p className="mt-1 text-2xl font-extrabold text-brand-800">
                    {data.flexible_count}{" "}
                    <span className="text-sm font-medium text-brand-700/80">
                      kursus
                    </span>
                  </p>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Tetap Ditemukan SukaPath</span>
                  </div>
                  <p className="mt-1 text-2xl font-extrabold text-amber-900">
                    +{data.only_in_flexible_count}{" "}
                    <span className="text-sm font-medium text-amber-800/80">
                      kursus
                    </span>
                  </p>
                </div>
              </div>

              {/* Highlight Kursus yang Terselamatkan */}
              {data.only_in_flexible && data.only_in_flexible.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                  <h3 className="mb-1 text-sm font-bold text-amber-900">
                    Kursus Berkualitas yang Tetap Muncul di SukaPath
                  </h3>
                  <p className="mb-3 text-xs text-amber-800/90">
                    Kursus berikut tereliminasi oleh filter kaku karena sedikit
                    melewati batas angka, tetapi tetap direkomendasikan dengan
                    Skor Kecocokan yang proporsional.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {data.only_in_flexible.map((c) => (
                      <span
                        key={c.id_kursus}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-sm"
                      >
                        <span>{c.nama_kursus}</span>
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-bold text-amber-800">
                          {scoreToPercent(c.fire_strength)}%
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Kolom Berdampingan */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* Panel Kiri: SQL Standar */}
                <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200">
                  <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900">
                        Filter Kaku (SQL Standar)
                      </h3>
                      <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                        {data.sql_count} hasil
                      </span>
                    </div>
                    <p className="mt-1.5 break-all rounded-lg bg-slate-900 px-2.5 py-1.5 font-mono text-[11px] text-emerald-300">
                      {data.sql_query}
                    </p>
                  </div>

                  <div className="divide-y divide-slate-100 bg-white">
                    {data.sql_results.length === 0 ? (
                      <p className="px-4 py-10 text-center text-xs text-slate-500">
                        Tidak ada kursus yang lolos filter kaku ini.
                      </p>
                    ) : (
                      data.sql_results.map((c) => (
                        <div key={c.id_kursus} className="px-4 py-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold text-slate-900">
                                {c.nama_kursus}
                              </p>
                              <p className="text-xs text-slate-500">
                                {c.platform} · {c.peminatan}
                              </p>
                            </div>
                            <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                              Lolos
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                            <span className="font-semibold text-slate-800">
                              {formatRupiah(c.harga_rp)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {Number(c.durasi_jam).toFixed(1)} jam
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                              {Number(c.rating).toFixed(1)}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Panel Kanan: Rekomendasi Fleksibel */}
                <div className="flex flex-col overflow-hidden rounded-xl border border-brand-200">
                  <div className="border-b border-brand-200 bg-brand-50/70 px-4 py-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-brand-900">
                        Rekomendasi Fleksibel SukaPath
                      </h3>
                      <span className="rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-bold text-white">
                        {data.flexible_count} hasil
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-brand-800/80">
                      Diurutkan dari Skor Kecocokan tertinggi agar kursus di
                      sekitar batas angka tetap terdeteksi secara adil.
                    </p>
                  </div>

                  <div className="divide-y divide-slate-100 bg-white">
                    {data.flexible_results.length === 0 ? (
                      <p className="px-4 py-10 text-center text-xs text-slate-500">
                        Tidak ada kursus dengan Skor Kecocokan di atas 0%.
                      </p>
                    ) : (
                      data.flexible_results.map((c) => {
                        const isExtra = onlyInFlexibleIds.has(c.id_kursus);
                        const pct = scoreToPercent(c.fire_strength);
                        return (
                          <div
                            key={c.id_kursus}
                            className={`px-4 py-3 ${
                              isExtra ? "bg-amber-50/60" : ""
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <p className="text-sm font-bold text-slate-900">
                                    #{c.rank} {c.nama_kursus}
                                  </p>
                                  {isExtra && (
                                    <span className="rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-900">
                                      Tetap Ditemukan
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-500">
                                  {c.platform} · {c.peminatan}
                                </p>
                              </div>
                              <span className="shrink-0 rounded-lg bg-brand-100 px-2.5 py-1 text-xs font-extrabold text-brand-800 tabular-nums">
                                {pct}%
                              </span>
                            </div>
                            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                              <div className="flex flex-wrap items-center gap-3">
                                <span className="font-semibold text-slate-800">
                                  {formatRupiah(c.harga_rp)}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {Number(c.durasi_jam).toFixed(1)} jam
                                </span>
                                <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                  {Number(c.rating).toFixed(1)}
                                </span>
                              </div>
                              <a
                                href={c.link_kursus}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"
                              >
                                <span>Lihat</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Modal */}
        <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-5 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
