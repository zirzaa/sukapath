import React from "react";
import { Compass, ShieldCheck, ArrowLeft } from "lucide-react";

export default function Navbar({ activePage, onNavigate }) {
  const isAdmin = activePage === "admin";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-emerald-700 text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Compass className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Suka<span className="text-brand-600">Path</span>
              </span>
              <span className="hidden rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-700 ring-1 ring-inset ring-brand-600/20 sm:inline-block">
                Informatika UIN Suka
              </span>
            </div>
            <p className="text-xs font-medium text-slate-500">
              Sistem Rekomendasi Kursus Online
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate(isAdmin ? "home" : "admin")}
          className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-brand-500/40 ${
            isAdmin
              ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              : "bg-slate-900 text-white shadow-sm hover:bg-brand-700"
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
