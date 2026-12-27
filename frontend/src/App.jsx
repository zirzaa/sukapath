import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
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
          <div className="mx-auto max-w-[1320px] space-y-8 px-5 py-9 sm:space-y-10 sm:px-8 sm:py-12 lg:px-10">
            {/* Hero Ringkas & Lapang */}
            <section className="max-w-3xl space-y-3.5 text-center sm:text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">
                Informatika · UIN Sunan Kalijaga
              </p>
              <h1 className="text-3xl font-bold leading-[1.2] tracking-tight text-ink sm:text-[2.25rem]">
                Temukan kursus online yang{" "}
                <span className="text-brand-600">paling cocok</span> untuk
                peminatanmu
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                Atur peminatan, tipe akses, dan preferensi belajarmu dari Udemy,
                Coursera, maupun Skill Academy. Setiap hasil langsung diurutkan
                berdasarkan Skor Kecocokan tertinggi.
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
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm font-medium text-red-700">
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

      <footer className="mt-12 border-t border-sage-200/80 bg-white/70">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-2 px-5 py-5 text-xs text-ink-muted sm:flex-row sm:px-8 lg:px-10">
          <p className="font-semibold text-ink-secondary">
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
