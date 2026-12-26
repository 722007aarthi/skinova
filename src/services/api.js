const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const TOKEN_KEY = "skinova_token";
const USER_KEY = "skinova_user";

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(token, user) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function buildUrl(path) {
  return `${API_BASE_URL}${path}`;
}

function buildHeaders(extraHeaders = {}, isFormData = false) {
  const headers = { ...extraHeaders };
  if (!isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  const token = getAuthToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const response = await fetch(buildUrl(path), {
    ...options,
    headers: buildHeaders(options.headers, isFormData),
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    let detail = data?.detail || data?.message;
    if (!detail) {
      if (response.status === 502 || response.status === 503 || response.status === 504) {
        detail =
          "Backend server is not reachable (502). Start the FastAPI server on http://127.0.0.1:8000 and try again.";
      } else {
        detail = `Request failed (${response.status})`;
      }
    }
    throw new Error(detail);
  }

  return data;
}

export function resolveMediaUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  return `${API_BASE_URL}${url}`;
}

export const api = {
  health: () => request("/health"),

  register: (payload) =>
    request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  loginDoctor: (payload) => {
    const formData = new FormData();
    formData.append("email", payload.email);
    formData.append("password", payload.password);
    return request("/api/doctors/login", {
      method: "POST",
      body: formData,
    });
  },

  getDashboard: () => request("/api/auth/dashboard"),

  getDoctors: (params = {}) => {
    const query = typeof params === "string" ? { city: params } : params || {};
    const search = new URLSearchParams();
    if (query.city && query.city.trim()) search.set("city", query.city.trim());
    if (query.lat !== undefined && query.lat !== null && query.lat !== "") {
      search.set("lat", String(query.lat));
    }
    if (query.lon !== undefined && query.lon !== null && query.lon !== "") {
      search.set("lon", String(query.lon));
    }
    if (query.maxDistanceKm !== undefined && query.maxDistanceKm !== null && query.maxDistanceKm !== "") {
      search.set("max_distance_km", String(query.maxDistanceKm));
    }
    if (query.specialization && query.specialization.trim()) {
      search.set("specialization", query.specialization.trim());
    }
    if (query.maxFee !== undefined && query.maxFee !== null && query.maxFee !== "") {
      search.set("max_fee", String(query.maxFee));
    }
    if (query.availableDay && query.availableDay.trim()) {
      search.set("available_day", query.availableDay.trim());
    }
    const qs = search.toString();
    const hasCoords = search.has("lat") && search.has("lon");
    const path = hasCoords ? "/api/doctors/nearby" : "/api/doctors";
    return request(qs ? `${path}?${qs}` : path);
  },

  registerDoctor: (formData) =>
    request("/api/doctors/register", {
      method: "POST",
      body: formData,
    }),

  getAppointments: (email = "") => {
    const qs = email.trim() ? `?email=${encodeURIComponent(email.trim())}` : "";
    return request(`/api/appointments${qs}`);
  },

  createAppointment: (payload) =>
    request("/api/appointments", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  cancelAppointment: (id) =>
    request(`/api/appointments/${encodeURIComponent(id)}/cancel`, {
      method: "PATCH",
    }),

  submitConsultationRequest: (payload) =>
    request("/api/appointments/request", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  analyzeSkin: (formData) =>
    request("/api/skin/analyze", {
      method: "POST",
      body: formData,
    }),

  warmupModel: () =>
    request("/api/skin/warmup", {
      method: "POST",
    }),

  getAnalysisHistory: () => request("/api/skin/history"),

  reverseGeocode: (lat, lon) =>
    request(
      `/api/location/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`
    ),

  // Doctor endpoints
  getDoctorProfile: () => request("/api/doctors/me"),

  getDoctorDashboard: () => request("/api/doctors/dashboard"),

  getDoctorAppointments: (status = "") => {
    const qs = status ? `?status=${encodeURIComponent(status)}` : "";
    return request(`/api/appointments/doctor${qs}`);
  },

  getDoctorAppointmentStats: () => request("/api/appointments/doctor/stats"),

  updateAppointmentStatus: (appointmentId, payload) =>
    request(`/api/appointments/${encodeURIComponent(appointmentId)}/status`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  // Notification endpoints
  getNotifications: (unreadOnly = false) => {
    const qs = unreadOnly ? "?unread_only=true" : "";
    return request(`/api/appointments/notifications${qs}`);
  },

  markNotificationRead: (notificationId) =>
    request(`/api/appointments/notifications/${encodeURIComponent(notificationId)}/read`, {
      method: "PATCH",
    }),

  markAllNotificationsRead: () =>
    request("/api/appointments/notifications/read-all", {
      method: "POST",
    }),
};
