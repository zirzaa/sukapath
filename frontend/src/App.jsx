import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import Navbar from "./components/Navbar";
import FilterPanel from "./components/FilterPanel";
import ResultTable from "./components/ResultTable";
import CompareModal from "./components/CompareModal";
import AdminPage from "./components/AdminPage";
import uinBg from "./assets/uin-suka.jpg";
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
    <div className="relative flex min-h-screen flex-col">
      {/* Background Foto UIN Sunan Kalijaga dengan overlay hijau muda transparan */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <img
          src={uinBg}
          alt=""
          className="h-full w-full scale-[1.01] object-cover object-[70%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#1C7856]/60 via-[#2E956E]/45 to-[#166347]/65" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_18%_18%,rgba(11,53,39,0.55),transparent_70%)]" />
      </div>

      <Navbar activePage={activePage} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activePage === "admin" ? (
          <AdminPage />
        ) : (
          <div className="mx-auto max-w-[1320px] space-y-8 px-5 py-9 sm:space-y-10 sm:px-8 sm:py-12 lg:px-10">
            {/* Hero Ringkas & Lapang dengan kontras tinggi di atas background hijau muda */}
            <section className="max-w-3xl space-y-3.5 text-center sm:text-left">
              <span className="inline-flex items-center rounded-full bg-[#0F4934]/55 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#F9E7B2] ring-1 ring-inset ring-white/30 backdrop-blur-sm">
                Informatika · UIN Sunan Kalijaga
              </span>
              <h1 className="text-3xl font-bold leading-[1.2] tracking-tight text-white drop-shadow-[0_2px_10px_rgba(7,31,23,0.5)] sm:text-[2.3rem]">
                Temukan kursus online yang{" "}
                <span className="text-[#F5D073]">paling cocok</span> untuk
                peminatanmu
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-white/95 drop-shadow-[0_1px_6px_rgba(7,31,23,0.45)] sm:text-[15px]">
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
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-white/95 px-4 py-3.5 text-sm font-medium text-red-700 shadow-card">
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

      <footer className="mt-12 border-t border-white/25 bg-[#165A41]/75 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-2 px-5 py-5 text-xs text-white/90 sm:flex-row sm:px-8 lg:px-10">
          <p className="font-semibold text-white">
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
