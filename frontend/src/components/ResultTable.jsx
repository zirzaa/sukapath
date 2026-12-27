import React from "react";
import {
  ExternalLink,
  Star,
  Clock,
  Info,
  BookOpen,
  Award,
} from "lucide-react";
import { formatRupiah, scoreToPercent } from "../services/api";

const FIELD_LABEL = {
  harga: "Kesesuaian Harga",
  durasi: "Kesesuaian Durasi",
  rating: "Kesesuaian Rating",
};

function getScoreBarColor(pct) {
  if (pct >= 75) return "bg-brand-600";
  if (pct >= 45) return "bg-brand-400";
  if (pct >= 20) return "bg-sage-400";
  return "bg-sage-200";
}

function getScoreTextColor(pct) {
  if (pct >= 75) return "text-brand-800";
  if (pct >= 45) return "text-brand-700";
  if (pct >= 20) return "text-ink-secondary";
  return "text-ink-muted";
}

function ScoreBadge({ score, detail }) {
  const pct = scoreToPercent(score);
  const entries = detail ? Object.entries(detail) : [];

  return (
    <div className="group relative min-w-[120px]">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span
          className={`text-sm font-semibold tabular-nums ${getScoreTextColor(pct)}`}
        >
          {pct}%
        </span>
        {entries.length > 0 && (
          <Info className="h-3.5 w-3.5 text-sage-400 transition group-hover:text-brand-600" />
        )}
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-sage-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${getScoreBarColor(pct)}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Tooltip rincian ramah pengguna */}
      {entries.length > 0 && (
        <div className="pointer-events-none invisible absolute bottom-full right-0 z-20 mb-2.5 w-56 translate-y-1 rounded-xl bg-brand-950 p-3.5 text-xs text-white opacity-0 shadow-modal transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
          <p className="mb-2 font-semibold text-brand-200">
            Rincian Skor Kecocokan
          </p>
          <ul className="space-y-1.5">
            {entries.map(([key, value]) => (
              <li key={key} className="flex items-center justify-between gap-3">
                <span className="text-sage-200">
                  {FIELD_LABEL[key] || key}
                </span>
                <span className="font-semibold tabular-nums text-white">
                  {scoreToPercent(value)}%
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-2.5 flex items-center justify-between border-t border-white/15 pt-2">
            <span className="text-sage-200">Skor Akhir</span>
            <span className="font-bold tabular-nums text-brand-200">{pct}%</span>
          </div>
        </div>
      )}
    </div>
  );
}

function RankBadge({ rank }) {
  if (rank === 1) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold tabular-nums text-white shadow-sm">
        1
      </span>
    );
  }
  if (rank === 2 || rank === 3) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold tabular-nums text-brand-800">
        {rank}
      </span>
    );
  }
  return (
    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium tabular-nums text-ink-muted">
      {rank}
    </span>
  );
}

export default function ResultTable({
  results,
  totalMatched,
  friendlyLabel,
  showZero,
  onToggleShowZero,
  loading,
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/70 bg-white/[0.97] shadow-[0_14px_40px_-14px_rgba(6,31,23,0.45)] backdrop-blur-sm">
      {/* Header Ringkasan */}
      <div className="flex flex-col gap-4 border-b border-sage-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Award className="h-5 w-5" strokeWidth={1.8} />
          </div>
          <div>
            <h2 className="text-base font-semibold text-ink">
              Hasil Rekomendasi Kursus
            </h2>
            <p className="mt-0.5 text-xs text-ink-secondary">
              <span className="font-semibold tabular-nums text-brand-700">
                {totalMatched}
              </span>{" "}
              kursus cocok
              {friendlyLabel ? (
                <>
                  {" "}
                  untuk preferensi{" "}
                  <span className="font-medium text-ink">
                    “{friendlyLabel}”
                  </span>
                </>
              ) : null}
            </p>
          </div>
        </div>

        {/* Toggle tampilkan skor 0 */}
        <label className="inline-flex cursor-pointer items-center gap-2.5 self-start rounded-xl border border-sage-200 bg-sage-50/60 px-3.5 py-2 text-xs font-medium text-ink-secondary transition hover:border-sage-300 hover:bg-sage-50 sm:self-auto">
          <input
            type="checkbox"
            checked={showZero}
            onChange={(e) => onToggleShowZero(e.target.checked)}
            className="h-4 w-4 rounded border-sage-300 accent-brand-600 focus:ring-brand-500/30"
          />
          <span>Tampilkan semua kursus (termasuk skor 0)</span>
        </label>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="space-y-3.5 p-6 sm:p-8">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-xl bg-sage-50"
            />
          ))}
        </div>
      ) : results.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-50 text-sage-400">
            <BookOpen className="h-7 w-7" strokeWidth={1.6} />
          </div>
          <h3 className="text-base font-semibold text-ink">
            Belum ada kursus yang memenuhi kriteria ini
          </h3>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink-muted">
            Coba ubah Filter Dasar, pilih Rekomendasi Cepat lain, atau aktifkan
            opsi tampilkan semua kursus.
          </p>
        </div>
      ) : (
        <>
          {/* Tampilan Tabel Desktop / Tablet */}
          <div className="custom-scrollbar hidden overflow-x-auto md:block">
            <table className="w-full min-w-[1000px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-sage-200/80 bg-sage-50/70 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  <th className="py-4 pl-6 pr-3 text-center">Peringkat</th>
                  <th className="px-4 py-4">Nama Kursus</th>
                  <th className="px-4 py-4">Platform</th>
                  <th className="px-4 py-4">Peminatan</th>
                  <th className="px-4 py-4">Tipe Akses</th>
                  <th className="px-4 py-4 text-right">Harga (Rp)</th>
                  <th className="px-4 py-4 text-right">Durasi (Jam)</th>
                  <th className="px-4 py-4 text-center">Rating</th>
                  <th className="px-4 py-4">Skor Kecocokan</th>
                  <th className="py-4 pl-3 pr-6 text-center">Link Kursus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-100">
                {results.map((course) => {
                  const isZero = Number(course.fire_strength) <= 0;
                  return (
                    <tr
                      key={course.id_kursus}
                      className={`transition-colors hover:bg-brand-50/45 ${
                        isZero ? "bg-sage-50/35 opacity-70" : ""
                      }`}
                    >
                      <td className="py-5 pl-6 pr-3 text-center">
                        <RankBadge rank={course.rank} />
                      </td>
                      <td className="max-w-[270px] px-4 py-5">
                        <p className="font-semibold leading-snug text-ink">
                          {course.nama_kursus}
                        </p>
                        <p className="mt-1 text-xs font-normal text-ink-muted">
                          {course.topik}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-5 text-sm font-medium text-ink-secondary">
                        {course.platform}
                      </td>
                      <td className="whitespace-nowrap px-4 py-5 text-sm text-ink-secondary">
                        {course.peminatan}
                      </td>
                      <td className="whitespace-nowrap px-4 py-5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            course.tipe_akses === "Gratis"
                              ? "bg-brand-50 text-brand-700"
                              : "bg-sage-100 text-ink-secondary"
                          }`}
                        >
                          {course.tipe_akses}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-5 text-right font-semibold tabular-nums text-ink">
                        {formatRupiah(course.harga_rp)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-5 text-right tabular-nums text-ink-secondary">
                        {Number(course.durasi_jam).toFixed(1)} jam
                      </td>
                      <td className="whitespace-nowrap px-4 py-5 text-center">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums text-ink">
                          <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
                          {Number(course.rating).toFixed(1)}
                        </span>
                      </td>
                      <td className="px-4 py-5">
                        <ScoreBadge
                          score={course.fire_strength}
                          detail={course.mu_detail}
                        />
                      </td>
                      <td className="whitespace-nowrap py-5 pl-3 pr-6 text-center">
                        <a
                          href={course.link_kursus}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-brand-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:border-brand-600 hover:bg-brand-600 hover:text-white"
                        >
                          <span>Kunjungi</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Tampilan Kartu Mobile */}
          <div className="divide-y divide-sage-100 md:hidden">
            {results.map((course) => {
              const isZero = Number(course.fire_strength) <= 0;
              return (
                <article
                  key={course.id_kursus}
                  className={`p-5 ${isZero ? "bg-sage-50/40 opacity-75" : ""}`}
                >
                  <div className="mb-3 flex items-start gap-3">
                    <RankBadge rank={course.rank} />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold leading-snug text-ink">
                        {course.nama_kursus}
                      </h3>
                      <p className="mt-1 text-xs text-ink-muted">
                        {course.platform} · {course.peminatan}
                      </p>
                    </div>
                  </div>

                  <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-secondary">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-medium ${
                        course.tipe_akses === "Gratis"
                          ? "bg-brand-50 text-brand-700"
                          : "bg-sage-100 text-ink-secondary"
                      }`}
                    >
                      {course.tipe_akses}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-ink">
                      <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
                      {Number(course.rating).toFixed(1)}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-ink-muted" />
                      {Number(course.durasi_jam).toFixed(1)} jam
                    </span>
                  </div>

                  <div className="mb-4 rounded-xl bg-sage-50/75 p-3.5">
                    <p className="mb-1.5 text-[11px] font-medium text-ink-muted">
                      Skor Kecocokan
                    </p>
                    <ScoreBadge
                      score={course.fire_strength}
                      detail={course.mu_detail}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold tabular-nums text-ink">
                      {formatRupiah(course.harga_rp)}
                    </span>
                    <a
                      href={course.link_kursus}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-brand-200 bg-white px-3.5 py-2 text-xs font-semibold text-brand-700 transition hover:bg-brand-600 hover:text-white"
                    >
                      <span>Buka Kursus</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
