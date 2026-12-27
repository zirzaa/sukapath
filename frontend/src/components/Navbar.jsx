import React from "react";
import { Compass, ShieldCheck, ArrowLeft } from "lucide-react";

export default function Navbar({ activePage, onNavigate }) {
  const isAdmin = activePage === "admin";

  return (
    <header className="sticky top-0 z-30 border-b border-sage-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="group flex items-center gap-3.5 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm transition-colors duration-200 group-hover:bg-brand-700">
            <Compass className="h-5 w-5" strokeWidth={2} />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2.5">
              <span className="text-[19px] font-bold tracking-tight text-ink">
                Suka<span className="text-brand-600">Path</span>
              </span>
              <span className="hidden h-4 w-px bg-sage-200 sm:inline-block" />
              <span className="hidden text-xs font-medium text-ink-muted sm:inline-block">
                Informatika UIN Sunan Kalijaga
              </span>
            </div>
            <p className="mt-0.5 text-xs font-normal text-ink-secondary">
              Sistem Rekomendasi Kursus Online
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate(isAdmin ? "home" : "admin")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-brand-500/30 ${
            isAdmin
              ? "border border-sage-200 bg-white text-ink-secondary hover:border-sage-300 hover:bg-sage-50 hover:text-ink"
              : "border border-sage-200 bg-sage-50 text-brand-700 hover:border-brand-300 hover:bg-brand-50"
          }`}
        >
          {isAdmin ? (
            <>
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali ke Beranda</span>
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4" />
              <span>Admin</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
