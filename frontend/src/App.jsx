import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, GraduationCap } from "lucide-react";
import Navbar from "./components/Navbar";
import FilterPanel from "./components/FilterPanel";
import ResultTable from "./components/ResultTable";
import CompareModal from "./components/CompareModal";
import AdminPage from "./components/AdminPage";
import { compareSearchResults, searchRecommendations } from "./services/api";

const DEFAULT_FILTERS = {
  tipe_akses: "Semua",
  peminatan: "Semua",
  scenario: "Q1",
  operator: "AND",
  criteria: {
    harga: "MURAH",
    durasi: "",
    rating: "SANGAT_BAGUS",
  },
};

export default function App() {
  const [activePage, setActivePage] = useState("home");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [showZero, setShowZero] = useState(false);

  const [searchData, setSearchData] = useState({
    results: [],
    total_matched: 0,
    friendly_label: "Murah & Rating Tinggi",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [compareOpen, setCompareOpen] = useState(false);
  const [compareData, setCompareData] = useState(null);
  const [comparing, setComparing] = useState(false);

  const buildPayload = (currentFilters, includeZero) => ({
    tipe_akses: currentFilters.tipe_akses,
    peminatan: currentFilters.peminatan,
    scenario: currentFilters.scenario,
    operator: currentFilters.operator,
    criteria:
      currentFilters.scenario === "CUSTOM" ? currentFilters.criteria : null,
    show_zero: includeZero,
  });

  const runSearch = useCallback(async (targetFilters, includeZero) => {
    setLoading(true);
    setError("");
    try {
      const data = await searchRecommendations(
        buildPayload(targetFilters, includeZero)
      );
      setSearchData({
        results: data.results || [],
        total_matched: data.total_matched ?? 0,
        friendly_label: data.friendly_label || "",
      });
    } catch (err) {
      setError(err.message);
      setSearchData({ results: [], total_matched: 0, friendly_label: "" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activePage === "home") {
      runSearch(DEFAULT_FILTERS, showZero);
    }
    // Muat hasil awal saat pertama kali membuka beranda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleShowZero = (checked) => {
    setShowZero(checked);
    runSearch(filters, checked);
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setShowZero(false);
    runSearch(DEFAULT_FILTERS, false);
  };

  const handleCompare = async () => {
    setCompareOpen(true);
    setComparing(true);
    setError("");
    try {
      const data = await compareSearchResults(buildPayload(filters, false));
      setCompareData(data);
    } catch (err) {
      setCompareOpen(false);
      setError(err.message);
    } finally {
      setComparing(false);
    }
  };

  const handleNavigate = (page) => {
    setActivePage(page);
    if (page === "home") {
      runSearch(filters, showZero);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar activePage={activePage} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activePage === "admin" ? (
          <AdminPage />
        ) : (
          <div className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
            {/* Hero Ringkas */}
            <section className="space-y-2.5 text-center sm:text-left">
              <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-600/20">
                <GraduationCap className="h-3.5 w-3.5" />
                <span>Khusus Mahasiswa Informatika UIN Sunan Kalijaga</span>
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                Temukan Kursus Online{" "}
                <span className="text-brand-600">Paling Cocok</span> untuk
                Peminatanmu
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Pilih peminatan, tipe akses, dan preferensi belajarmu dari Udemy,
                Coursera, serta Skill Academy — kami urutkan berdasarkan Skor
                Kecocokan terbaik.
              </p>
            </section>

            {/* Panel Filter */}
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              onSearch={() => runSearch(filters, showZero)}
              onCompare={handleCompare}
              onReset={handleReset}
              loading={loading}
              comparing={comparing}
            />

            {/* Pesan Error */}
            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Tabel Hasil */}
            <ResultTable
              results={searchData.results}
              totalMatched={searchData.total_matched}
              friendlyLabel={searchData.friendly_label}
              showZero={showZero}
              onToggleShowZero={handleToggleShowZero}
              loading={loading}
            />
          </div>
        )}
      </main>

      <footer className="mt-8 border-t border-slate-200/80 bg-white/70">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-semibold text-slate-700">
            SukaPath — Sistem Rekomendasi Kursus Online
          </p>
          <p>Program Studi Informatika · UIN Sunan Kalijaga Yogyakarta</p>
        </div>
      </footer>

      <CompareModal
        isOpen={compareOpen}
        data={compareData}
        loading={comparing}
        onClose={() => setCompareOpen(false)}
      />
    </div>
  );
}
