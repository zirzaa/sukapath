const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(
  /\/+$/,
  ""
);

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      `Tidak dapat terhubung ke server (${API_BASE_URL}). Pastikan backend sudah berjalan.`
    );
  }

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  }

  if (!response.ok) {
    const message =
      (data && (data.detail || data.message)) ||
      `Permintaan gagal dengan status ${response.status}.`;
    const err = new Error(typeof message === "string" ? message : JSON.stringify(message));
    err.status = response.status;
    throw err;
  }

  return data;
}

export function getCourses({ tipe_akses, peminatan } = {}) {
  const params = new URLSearchParams();
  if (tipe_akses && tipe_akses !== "Semua") {
    params.set("tipe_akses", tipe_akses);
  }
  if (peminatan && peminatan !== "Semua") {
    params.set("peminatan", peminatan);
  }
  const qs = params.toString();
  return request(`/api/courses${qs ? `?${qs}` : ""}`);
}

export function searchRecommendations(payload) {
  return request("/api/search/fuzzy", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function compareSearchResults(payload) {
  return request("/api/search/compare", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function adminLogin(credentials) {
  return request("/api/admin/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export function verifyAdminToken(token) {
  return request("/api/admin/verify", {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function createCourse(token, courseData) {
  return request("/api/courses", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(courseData),
  });
}

export function updateCourse(token, idKursus, courseData) {
  return request(`/api/courses/${encodeURIComponent(idKursus)}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(courseData),
  });
}

export function deleteCourse(token, idKursus) {
  return request(`/api/courses/${encodeURIComponent(idKursus)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function formatRupiah(value) {
  const num = Number(value || 0);
  if (num === 0) return "Gratis";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatNumberRp(value) {
  return new Intl.NumberFormat("id-ID").format(Number(value || 0));
}

export function scoreToPercent(score) {
  return Math.round(Math.max(0, Math.min(1, Number(score || 0))) * 100);
}
