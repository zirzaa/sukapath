import React, { useEffect, useMemo, useState } from "react";
import {
  LogOut,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  BookMarked,
} from "lucide-react";
import logoImg from "../assets/sukapath-logo.png";
import {
  adminLogin,
  createCourse,
  deleteCourse,
  formatRupiah,
  getCourses,
  updateCourse,
  verifyAdminToken,
} from "../services/api";

const TOKEN_KEY = "sukapath_admin_token";
const USER_KEY = "sukapath_admin_user";

const PLATFORMS = ["Udemy", "Coursera", "Skill Academy"];
const PEMINATAN_LIST = [
  "Sistem Cerdas",
  "RPL",
  "Sistem Informasi",
  "Jaringan",
];
const TIPE_AKSES_LIST = ["Gratis", "Berbayar"];

const inputClass =
  "w-full rounded-xl border border-sage-200 bg-sage-50/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 transition focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/15 disabled:opacity-60";

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

const EMPTY_FORM = {
  id_kursus: "",
  nama_kursus: "",
  platform: "Udemy",
  peminatan: "Sistem Cerdas",
  topik: "",
  tipe_akses: "Gratis",
  harga_rp: 0,
  durasi_jam: 1.5,
  rating: 4.5,
  link_kursus: "https://",
  terakhir_diperbarui: todayIso(),
};

export default function AdminPage() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [adminUser, setAdminUser] = useState(
    () => localStorage.getItem(USER_KEY) || "admin"
  );
  const [checkingSession, setCheckingSession] = useState(Boolean(token));

  // State login form
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // State dashboard CRUD
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [query, setQuery] = useState("");
  const [feedback, setFeedback] = useState(null);

  // Modal Tambah / Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Modal Konfirmasi Hapus
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCourses = async () => {
    setLoadingCourses(true);
    try {
      const data = await getCourses();
      setCourses(data.courses || []);
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setLoadingCourses(false);
    }
  };

  useEffect(() => {
    let active = true;
    if (!token) {
      setCheckingSession(false);
      return undefined;
    }
    verifyAdminToken(token)
      .then((res) => {
        if (!active) return;
        setAdminUser(res.username || "admin");
        loadCourses();
      })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setToken("");
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await adminLogin({ username, password });
      localStorage.setItem(TOKEN_KEY, res.access_token);
      localStorage.setItem(USER_KEY, res.username || "admin");
      setAdminUser(res.username || "admin");
      setToken(res.access_token);
      setPassword("");
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken("");
    setCourses([]);
    setFeedback(null);
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ ...EMPTY_FORM, terakhir_diperbarui: todayIso() });
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (course) => {
    setEditingId(course.id_kursus);
    setFormData({
      id_kursus: course.id_kursus,
      nama_kursus: course.nama_kursus,
      platform: course.platform,
      peminatan: course.peminatan,
      topik: course.topik,
      tipe_akses: course.tipe_akses,
      harga_rp: course.harga_rp,
      durasi_jam: course.durasi_jam,
      rating: course.rating,
      link_kursus: course.link_kursus,
      terakhir_diperbarui: course.terakhir_diperbarui || todayIso(),
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      const payload = {
        ...formData,
        id_kursus: formData.id_kursus.trim() || null,
        harga_rp:
          formData.tipe_akses === "Gratis" ? 0 : Number(formData.harga_rp || 0),
        durasi_jam: Number(formData.durasi_jam),
        rating: Number(formData.rating),
      };

      if (editingId) {
        await updateCourse(token, editingId, payload);
        setFeedback({
          type: "success",
          message: `Kursus ${editingId} berhasil diperbarui.`,
        });
      } else {
        const res = await createCourse(token, payload);
        setFeedback({
          type: "success",
          message: `Kursus ${res.course?.id_kursus || ""} berhasil ditambahkan.`,
        });
      }
      setModalOpen(false);
      await loadCourses();
    } catch (err) {
      if (err.status === 401) {
        handleLogout();
      } else {
        setFormError(err.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCourse(token, deleteTarget.id_kursus);
      setFeedback({
        type: "success",
        message: `Kursus ${deleteTarget.id_kursus} berhasil dihapus.`,
      });
      setDeleteTarget(null);
      await loadCourses();
    } catch (err) {
      if (err.status === 401) {
        handleLogout();
      } else {
        setFeedback({ type: "error", message: err.message });
      }
    } finally {
      setDeleting(false);
    }
  };

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.id_kursus.toLowerCase().includes(q) ||
        c.nama_kursus.toLowerCase().includes(q) ||
        c.platform.toLowerCase().includes(q) ||
        c.peminatan.toLowerCase().includes(q) ||
        c.topik.toLowerCase().includes(q)
    );
  }, [courses, query]);

  const stats = useMemo(() => {
    const total = courses.length;
    const gratis = courses.filter((c) => c.tipe_akses === "Gratis").length;
    const berbayar = total - gratis;
    return { total, gratis, berbayar };
  }, [courses]);

  if (checkingSession) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center text-sm font-medium text-white/90">
        Memeriksa sesi admin...
      </div>
    );
  }

  // Halaman Login Admin
  if (!token) {
    return (
      <div className="mx-auto flex max-w-md flex-col justify-center px-5 py-16 sm:py-24">
        <div className="rounded-2xl border border-white/70 bg-white/[0.97] p-7 shadow-[0_18px_46px_-14px_rgba(6,31,23,0.5)] backdrop-blur-sm sm:p-9">
          <div className="mb-7 text-center">
            <img
              src={logoImg}
              alt="Logo SukaPath"
              className="mx-auto mb-3.5 h-16 w-16 object-contain"
            />
            <h1 className="text-xl font-bold text-ink">Login Admin SukaPath</h1>
            <p className="mt-1.5 text-sm text-ink-secondary">
              Masuk untuk mengelola katalog kursus DT_KURSUS.
            </p>
          </div>

          {loginError && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-user"
                className="mb-1.5 block text-xs font-medium text-ink-secondary"
              >
                Username
              </label>
              <input
                id="admin-user"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username admin"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="admin-pass"
                className="mb-1.5 block text-xs font-medium text-ink-secondary"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-pass"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Lihat password"
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-muted hover:text-ink"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="mt-2 w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:opacity-60"
            >
              {loginLoading ? "Memverifikasi..." : "Masuk ke Dashboard"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Dashboard Admin CRUD
  return (
    <div className="mx-auto max-w-[1320px] space-y-7 px-5 py-9 sm:px-8 lg:px-10">
      {/* Header Dashboard */}
      <div className="flex flex-col gap-5 rounded-2xl border border-white/70 bg-white/[0.97] p-6 shadow-[0_14px_40px_-14px_rgba(6,31,23,0.45)] backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <BookMarked className="h-5 w-5" strokeWidth={1.8} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-ink">Kelola Data Kursus</h1>
            <p className="mt-0.5 text-xs text-ink-secondary">
              Masuk sebagai{" "}
              <span className="font-semibold text-ink">{adminUser}</span> ·
              Tabel DT_KURSUS
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Kursus</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-sage-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-secondary transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Kartu Statistik */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/70 bg-white/[0.97] p-5 shadow-[0_10px_28px_-12px_rgba(6,31,23,0.4)]">
          <p className="text-xs font-medium text-ink-muted">Total Kursus</p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-ink">
            {stats.total}
          </p>
        </div>
        <div className="rounded-xl border border-brand-200/80 bg-brand-50/[0.96] p-5 shadow-[0_10px_28px_-12px_rgba(6,31,23,0.4)]">
          <p className="text-xs font-medium text-brand-700">Kursus Gratis</p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-brand-900">
            {stats.gratis}
          </p>
        </div>
        <div className="rounded-xl border border-white/70 bg-sage-50/[0.96] p-5 shadow-[0_10px_28px_-12px_rgba(6,31,23,0.4)]">
          <p className="text-xs font-medium text-ink-secondary">
            Kursus Berbayar
          </p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-ink">
            {stats.berbayar}
          </p>
        </div>
      </div>

      {/* Notifikasi */}
      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-brand-200 bg-brand-50 text-brand-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="rounded-lg p-1 hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Tabel Data */}
      <div className="overflow-hidden rounded-2xl border border-white/70 bg-white/[0.97] shadow-[0_14px_40px_-14px_rgba(6,31,23,0.45)] backdrop-blur-sm">
        <div className="flex flex-col gap-3.5 border-b border-sage-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-ink">
            Daftar Kursus{" "}
            <span className="font-normal tabular-nums text-ink-muted">
              ({filteredCourses.length})
            </span>
          </p>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari ID, nama, topik, platform..."
              className={`${inputClass} py-2 pl-10`}
            />
          </div>
        </div>

        <div className="custom-scrollbar overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-sage-200/80 bg-sage-50/70 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                <th className="py-4 pl-6 pr-3">ID</th>
                <th className="px-4 py-4">Nama Kursus</th>
                <th className="px-4 py-4">Platform</th>
                <th className="px-4 py-4">Peminatan</th>
                <th className="px-4 py-4">Akses</th>
                <th className="px-4 py-4 text-right">Harga</th>
                <th className="px-4 py-4 text-right">Durasi</th>
                <th className="px-4 py-4 text-center">Rating</th>
                <th className="px-4 py-4">Diperbarui</th>
                <th className="py-4 pl-3 pr-6 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-100">
              {loadingCourses ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-6 py-12 text-center text-sm text-ink-muted"
                  >
                    Memuat data kursus...
                  </td>
                </tr>
              ) : filteredCourses.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-6 py-12 text-center text-sm text-ink-muted"
                  >
                    Tidak ada data kursus yang cocok.
                  </td>
                </tr>
              ) : (
                filteredCourses.map((c) => (
                  <tr key={c.id_kursus} className="hover:bg-brand-50/40">
                    <td className="whitespace-nowrap py-4 pl-6 pr-3 text-xs font-semibold tabular-nums text-ink-secondary">
                      {c.id_kursus}
                    </td>
                    <td className="max-w-[260px] px-4 py-4">
                      <p className="font-semibold text-ink">{c.nama_kursus}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">{c.topik}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-ink-secondary">
                      {c.platform}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-ink-secondary">
                      {c.peminatan}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          c.tipe_akses === "Gratis"
                            ? "bg-brand-50 text-brand-700"
                            : "bg-sage-100 text-ink-secondary"
                        }`}
                      >
                        {c.tipe_akses}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right font-semibold tabular-nums text-ink">
                      {formatRupiah(c.harga_rp)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums text-ink-secondary">
                      {Number(c.durasi_jam).toFixed(1)} jam
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center font-semibold tabular-nums text-ink">
                      {Number(c.rating).toFixed(1)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs tabular-nums text-ink-muted">
                      {c.terakhir_diperbarui}
                    </td>
                    <td className="whitespace-nowrap py-4 pl-3 pr-6 text-center">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(c)}
                          className="inline-flex items-center gap-1 rounded-lg border border-sage-200 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(c)}
                          className="inline-flex items-center gap-1 rounded-lg border border-sage-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:border-red-200 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Kursus */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/50 p-4 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="custom-scrollbar max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-sage-200/80 px-6 py-5 sm:px-7">
              <h2 className="text-lg font-bold text-ink">
                {editingId
                  ? `Edit Kursus (${editingId})`
                  : "Tambah Kursus Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-sage-50 hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCourse} className="space-y-5 p-6 sm:p-7">
              {formError && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                    ID Kursus (opsional saat tambah)
                  </label>
                  <input
                    type="text"
                    disabled={Boolean(editingId)}
                    value={formData.id_kursus}
                    onChange={(e) =>
                      setFormData({ ...formData, id_kursus: e.target.value })
                    }
                    placeholder="Otomatis, misal KRS-016"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                    Terakhir Diperbarui
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.terakhir_diperbarui}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        terakhir_diperbarui: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  Nama Kursus
                </label>
                <input
                  type="text"
                  required
                  value={formData.nama_kursus}
                  onChange={(e) =>
                    setFormData({ ...formData, nama_kursus: e.target.value })
                  }
                  placeholder="Contoh: Pemrograman Python untuk Pemula"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                    Platform
                  </label>
                  <select
                    value={formData.platform}
                    onChange={(e) =>
                      setFormData({ ...formData, platform: e.target.value })
                    }
                    className={inputClass}
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                    Peminatan
                  </label>
                  <select
                    value={formData.peminatan}
                    onChange={(e) =>
                      setFormData({ ...formData, peminatan: e.target.value })
                    }
                    className={inputClass}
                  >
                    {PEMINATAN_LIST.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  Topik
                </label>
                <input
                  type="text"
                  required
                  value={formData.topik}
                  onChange={(e) =>
                    setFormData({ ...formData, topik: e.target.value })
                  }
                  placeholder="Contoh: Machine Learning, Pengembangan Web, Basis Data"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                    Tipe Akses
                  </label>
                  <select
                    value={formData.tipe_akses}
                    onChange={(e) => {
                      const nextTipe = e.target.value;
                      setFormData({
                        ...formData,
                        tipe_akses: nextTipe,
                        harga_rp: nextTipe === "Gratis" ? 0 : formData.harga_rp,
                      });
                    }}
                    className={inputClass}
                  >
                    {TIPE_AKSES_LIST.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    required
                    disabled={formData.tipe_akses === "Gratis"}
                    value={
                      formData.tipe_akses === "Gratis" ? 0 : formData.harga_rp
                    }
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        harga_rp: Number(e.target.value),
                      })
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                    Durasi (Jam)
                  </label>
                  <input
                    type="number"
                    min={0.1}
                    step={0.1}
                    required
                    value={formData.durasi_jam}
                    onChange={(e) =>
                      setFormData({ ...formData, durasi_jam: e.target.value })
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                    Rating (1–5)
                  </label>
                  <input
                    type="number"
                    min={1.0}
                    max={5.0}
                    step={0.1}
                    required
                    value={formData.rating}
                    onChange={(e) =>
                      setFormData({ ...formData, rating: e.target.value })
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  Link Kursus
                </label>
                <input
                  type="url"
                  required
                  value={formData.link_kursus}
                  onChange={(e) =>
                    setFormData({ ...formData, link_kursus: e.target.value })
                  }
                  placeholder="https://www.udemy.com/course/..."
                  className={inputClass}
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-sage-100 pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-sage-200 bg-white px-4 py-2 text-sm font-medium text-ink-secondary hover:bg-sage-50 hover:text-ink"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
                >
                  {saving
                    ? "Menyimpan..."
                    : editingId
                    ? "Simpan Perubahan"
                    : "Tambah Kursus"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-modal sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-ink">Hapus Kursus?</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Anda yakin ingin menghapus{" "}
              <span className="font-semibold text-ink">
                {deleteTarget.nama_kursus}
              </span>{" "}
              ({deleteTarget.id_kursus})? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-sage-200 bg-white px-4 py-2 text-sm font-medium text-ink-secondary hover:bg-sage-50 hover:text-ink"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
