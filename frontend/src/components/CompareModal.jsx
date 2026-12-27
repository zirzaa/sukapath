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
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/50 p-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
    >
      <div
        className="custom-scrollbar relative flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-start justify-between gap-4 border-b border-sage-200/80 px-6 py-5 sm:px-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Scale className="h-5 w-5" strokeWidth={1.8} />
            </div>
            <div>
              <h2
                id="compare-modal-title"
                className="text-lg font-bold text-ink"
              >
                Perbandingan Hasil Pencarian
              </h2>
              <p className="mt-0.5 text-xs text-ink-secondary">
                Filter Kaku (SQL Standar) vs Rekomendasi Fleksibel SukaPath
                {data?.friendly_label ? (
                  <>
                    {" "}
                    ·{" "}
                    <span className="font-semibold text-ink">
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
            className="rounded-lg p-2 text-ink-muted transition hover:bg-sage-50 hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Isi Modal */}
        <div className="custom-scrollbar flex-1 overflow-y-auto p-6 sm:p-8">
          {loading ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="h-64 animate-pulse rounded-xl bg-sage-50" />
              <div className="h-64 animate-pulse rounded-xl bg-sage-50" />
            </div>
          ) : !data ? (
            <p className="py-12 text-center text-sm text-ink-muted">
              Data perbandingan tidak tersedia.
            </p>
          ) : (
            <div className="space-y-6">
              {/* Ringkasan Angka */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-sage-200 bg-sage-50/70 p-5">
                  <div className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
                    <Database className="h-3.5 w-3.5 text-ink-muted" />
                    <span>Filter Kaku (SQL Standar)</span>
                  </div>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-ink">
                    {data.sql_count}{" "}
                    <span className="text-sm font-normal text-ink-muted">
                      kursus
                    </span>
                  </p>
                </div>

                <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-5">
                  <div className="flex items-center gap-2 text-xs font-medium text-brand-800">
                    <Sparkles className="h-3.5 w-3.5 text-brand-600" />
                    <span>Rekomendasi Fleksibel</span>
                  </div>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-brand-900">
                    {data.flexible_count}{" "}
                    <span className="text-sm font-normal text-brand-700/80">
                      kursus
                    </span>
                  </p>
                </div>

                <div className="rounded-xl border border-gold-200 bg-gold-50/80 p-5">
                  <div className="flex items-center gap-2 text-xs font-medium text-gold-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Tetap Ditemukan SukaPath</span>
                  </div>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-gold-700">
                    +{data.only_in_flexible_count}{" "}
                    <span className="text-sm font-normal opacity-80">
                      kursus
                    </span>
                  </p>
                </div>
              </div>

              {/* Highlight Kursus yang Terselamatkan */}
              {data.only_in_flexible && data.only_in_flexible.length > 0 && (
                <div className="rounded-xl border border-gold-200 bg-gold-50/55 p-5">
                  <h3 className="text-sm font-semibold text-ink">
                    Kursus Berkualitas yang Tetap Muncul di SukaPath
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                    Kursus berikut tereliminasi oleh filter kaku karena sedikit
                    melewati batas angka, tetapi tetap direkomendasikan dengan
                    Skor Kecocokan yang proporsional.
                  </p>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {data.only_in_flexible.map((c) => (
                      <span
                        key={c.id_kursus}
                        className="inline-flex items-center gap-2 rounded-lg border border-gold-200 bg-white px-3 py-1.5 text-xs font-medium text-ink"
                      >
                        <span>{c.nama_kursus}</span>
                        <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-brand-700">
                          {scoreToPercent(c.fire_strength)}%
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Kolom Berdampingan */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {/* Panel Kiri: SQL Standar */}
                <div className="flex flex-col overflow-hidden rounded-xl border border-sage-200">
                  <div className="border-b border-sage-200 bg-sage-50/80 px-5 py-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-ink">
                        Filter Kaku (SQL Standar)
                      </h3>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold tabular-nums text-ink-secondary ring-1 ring-sage-200">
                        {data.sql_count} hasil
                      </span>
                    </div>
                    <p className="mt-2.5 break-all rounded-lg bg-brand-950 px-3 py-2 font-mono text-[11px] leading-relaxed text-brand-200">
                      {data.sql_query}
                    </p>
                  </div>

                  <div className="divide-y divide-sage-100 bg-white">
                    {data.sql_results.length === 0 ? (
                      <p className="px-5 py-12 text-center text-xs text-ink-muted">
                        Tidak ada kursus yang lolos filter kaku ini.
                      </p>
                    ) : (
                      data.sql_results.map((c) => (
                        <div key={c.id_kursus} className="px-5 py-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-ink">
                                {c.nama_kursus}
                              </p>
                              <p className="mt-0.5 text-xs text-ink-muted">
                                {c.platform} · {c.peminatan}
                              </p>
                            </div>
                            <span className="shrink-0 rounded-full bg-sage-100 px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary">
                              Lolos
                            </span>
                          </div>
                          <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-ink-secondary">
                            <span className="font-semibold tabular-nums text-ink">
                              {formatRupiah(c.harga_rp)}
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Clock className="h-3.5 w-3.5 text-ink-muted" />
                              {Number(c.durasi_jam).toFixed(1)} jam
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-ink">
                              <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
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
                  <div className="border-b border-brand-200/80 bg-brand-50/75 px-5 py-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-brand-900">
                        Rekomendasi Fleksibel SukaPath
                      </h3>
                      <span className="rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-white">
                        {data.flexible_count} hasil
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-brand-800/80">
                      Diurutkan dari Skor Kecocokan tertinggi agar kursus di
                      sekitar batas angka tetap terdeteksi secara adil.
                    </p>
                  </div>

                  <div className="divide-y divide-sage-100 bg-white">
                    {data.flexible_results.length === 0 ? (
                      <p className="px-5 py-12 text-center text-xs text-ink-muted">
                        Tidak ada kursus dengan Skor Kecocokan di atas 0%.
                      </p>
                    ) : (
                      data.flexible_results.map((c) => {
                        const isExtra = onlyInFlexibleIds.has(c.id_kursus);
                        const pct = scoreToPercent(c.fire_strength);
                        return (
                          <div
                            key={c.id_kursus}
                            className={`px-5 py-4 ${
                              isExtra ? "bg-gold-50/45" : ""
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-sm font-semibold text-ink">
                                    <span className="tabular-nums text-brand-700">
                                      #{c.rank}
                                    </span>{" "}
                                    {c.nama_kursus}
                                  </p>
                                  {isExtra && (
                                    <span className="rounded-full bg-gold-50 px-2 py-0.5 text-[10px] font-semibold text-gold-700 ring-1 ring-gold-200">
                                      Tetap Ditemukan
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 text-xs text-ink-muted">
                                  {c.platform} · {c.peminatan}
                                </p>
                              </div>
                              <span className="shrink-0 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-bold tabular-nums text-brand-800">
                                {pct}%
                              </span>
                            </div>
                            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
                              <div className="flex flex-wrap items-center gap-4">
                                <span className="font-semibold tabular-nums text-ink">
                                  {formatRupiah(c.harga_rp)}
                                </span>
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <Clock className="h-3.5 w-3.5 text-ink-muted" />
                                  {Number(c.durasi_jam).toFixed(1)} jam
                                </span>
                                <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-ink">
                                  <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
                                  {Number(c.rating).toFixed(1)}
                                </span>
                              </div>
                              <a
                                href={c.link_kursus}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:text-brand-800 hover:underline"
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
        <div className="flex justify-end border-t border-sage-200/80 bg-sage-50/60 px-6 py-4 sm:px-8">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
