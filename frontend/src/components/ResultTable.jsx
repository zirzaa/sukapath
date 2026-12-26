import React from "react";
import {
  ExternalLink,
  Star,
  Clock,
  Award,
  Info,
  BookOpen,
} from "lucide-react";
import { formatRupiah, scoreToPercent } from "../services/api";

const PLATFORM_STYLE = {
  Udemy: "bg-violet-50 text-violet-700 ring-violet-600/20",
  Coursera: "bg-blue-50 text-blue-700 ring-blue-600/20",
  "Skill Academy": "bg-teal-50 text-teal-700 ring-teal-600/20",
};

const FIELD_LABEL = {
  harga: "Kesesuaian Harga",
  durasi: "Kesesuaian Durasi",
  rating: "Kesesuaian Rating",
};

function getScoreBarColor(pct) {
  if (pct >= 75) return "bg-emerald-500";
  if (pct >= 45) return "bg-teal-500";
  if (pct >= 20) return "bg-amber-500";
  return "bg-slate-300";
}

function getScoreTextColor(pct) {
  if (pct >= 75) return "text-emerald-700";
  if (pct >= 45) return "text-teal-700";
  if (pct >= 20) return "text-amber-700";
  return "text-slate-500";
}

function ScoreBadge({ score, detail }) {
  const pct = scoreToPercent(score);
  const entries = detail ? Object.entries(detail) : [];

  return (
    <div className="group relative min-w-[128px]">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className={`text-sm font-bold tabular-nums ${getScoreTextColor(pct)}`}>
          {pct}%
        </span>
        {entries.length > 0 && (
          <Info className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-brand-600" />
        )}
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${getScoreBarColor(pct)}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Tooltip rincian ramah pengguna */}
      {entries.length > 0 && (
        <div className="pointer-events-none invisible absolute bottom-full right-0 z-20 mb-2 w-52 translate-y-1 rounded-xl bg-slate-900 p-3 text-xs text-white opacity-0 shadow-xl transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
          <p className="mb-1.5 font-bold text-emerald-300">
            Rincian Skor Kecocokan
          </p>
          <ul className="space-y-1">
            {entries.map(([key, value]) => (
              <li key={key} className="flex items-center justify-between gap-2">
                <span className="text-slate-300">{FIELD_LABEL[key] || key}</span>
                <span className="font-semibold tabular-nums">
                  {scoreToPercent(value)}%
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-2 border-t border-slate-700 pt-1.5 flex items-center justify-between">
            <span className="text-slate-300">Skor Akhir</span>
            <span className="font-bold text-white tabular-nums">{pct}%</span>
          </div>
        </div>
      )}
    </div>
  );
}

function RankBadge({ rank }) {
  if (rank === 1) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-xs font-extrabold text-amber-800 ring-1 ring-amber-300">
        1
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-extrabold text-slate-700 ring-1 ring-slate-300">
        2
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 text-xs font-extrabold text-orange-800 ring-1 ring-orange-300">
        3
      </span>
    );
  }
  return (
    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-xs font-bold text-slate-500 ring-1 ring-slate-200">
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
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft">
      {/* Header Ringkasan */}
      <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Award className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Hasil Rekomendasi Kursus
            </h2>
            <p className="text-xs text-slate-500">
              Ditemukan{" "}
              <span className="font-bold text-brand-700">{totalMatched}</span>{" "}
              kursus cocok
              {friendlyLabel ? (
                <>
                  {" "}
                  untuk preferensi{" "}
                  <span className="font-semibold text-slate-700">
                    “{friendlyLabel}”
                  </span>
                </>
              ) : null}
            </p>
          </div>
        </div>

        {/* Toggle tampilkan skor 0 */}
        <label className="inline-flex cursor-pointer items-center gap-2.5 self-start rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 sm:self-auto">
          <input
            type="checkbox"
            checked={showZero}
            onChange={(e) => onToggleShowZero(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          />
          <span>Tampilkan semua kursus (termasuk skor 0)</span>
        </label>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="space-y-3 p-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-14 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      ) : results.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <BookOpen className="h-7 w-7" />
          </div>
          <h3 className="text-base font-bold text-slate-800">
            Belum ada kursus yang memenuhi kriteria ini
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Coba ubah Filter Dasar, pilih Rekomendasi Cepat lain, atau aktifkan
            opsi tampilkan semua kursus.
          </p>
        </div>
      ) : (
        <>
          {/* Tampilan Tabel Desktop / Tablet */}
          <div className="custom-scrollbar hidden overflow-x-auto md:block">
            <table className="w-full min-w-[960px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3.5 text-center">Peringkat</th>
                  <th className="px-4 py-3.5">Nama Kursus</th>
                  <th className="px-4 py-3.5">Platform</th>
                  <th className="px-4 py-3.5">Peminatan</th>
                  <th className="px-4 py-3.5">Tipe Akses</th>
                  <th className="px-4 py-3.5 text-right">Harga (Rp)</th>
                  <th className="px-4 py-3.5 text-right">Durasi (Jam)</th>
                  <th className="px-4 py-3.5 text-center">Rating</th>
                  <th className="px-4 py-3.5">Skor Kecocokan</th>
                  <th className="px-4 py-3.5 text-center">Link Kursus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map((course) => {
                  const isZero = Number(course.fire_strength) <= 0;
                  return (
                    <tr
                      key={course.id_kursus}
                      className={`transition-colors hover:bg-brand-50/40 ${
                        isZero ? "bg-slate-50/40 opacity-75" : ""
                      }`}
                    >
                      <td className="px-4 py-3.5 text-center">
                        <RankBadge rank={course.rank} />
                      </td>
                      <td className="max-w-[260px] px-4 py-3.5">
                        <p className="font-bold leading-snug text-slate-900">
                          {course.nama_kursus}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {course.topik}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                            PLATFORM_STYLE[course.platform] ||
                            "bg-slate-100 text-slate-700 ring-slate-200"
                          }`}
                        >
                          {course.platform}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                        {course.peminatan}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            course.tipe_akses === "Gratis"
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
                              : "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20"
                          }`}
                        >
                          {course.tipe_akses}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold tabular-nums text-slate-800">
                        {formatRupiah(course.harga_rp)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums text-slate-700">
                        {Number(course.durasi_jam).toFixed(1)} jam
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-center">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-xs font-bold text-amber-700">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {Number(course.rating).toFixed(1)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <ScoreBadge
                          score={course.fire_strength}
                          detail={course.mu_detail}
                        />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-center">
                        <a
                          href={course.link_kursus}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600"
                        >
                          <span>Kunjungi</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Tampilan Kartu Mobile */}
          <div className="divide-y divide-slate-100 md:hidden">
            {results.map((course) => {
              const isZero = Number(course.fire_strength) <= 0;
              return (
                <article
                  key={course.id_kursus}
                  className={`p-4 ${isZero ? "bg-slate-50/60 opacity-80" : ""}`}
                >
                  <div className="mb-2.5 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <RankBadge rank={course.rank} />
                      <div>
                        <h3 className="text-sm font-bold leading-snug text-slate-900">
                          {course.nama_kursus}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {course.topik} · {course.peminatan}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mb-3 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                        PLATFORM_STYLE[course.platform] ||
                        "bg-slate-100 text-slate-700 ring-slate-200"
                      }`}
                    >
                      {course.platform}
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        course.tipe_akses === "Gratis"
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
                          : "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20"
                      }`}
                    >
                      {course.tipe_akses}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {Number(course.rating).toFixed(1)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      <Clock className="h-3 w-3" />
                      {Number(course.durasi_jam).toFixed(1)} jam
                    </span>
                  </div>

                  <div className="mb-3 rounded-xl bg-slate-50 p-3">
                    <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                      Skor Kecocokan
                    </p>
                    <ScoreBadge
                      score={course.fire_strength}
                      detail={course.mu_detail}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {formatRupiah(course.harga_rp)}
                    </span>
                    <a
                      href={course.link_kursus}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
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
