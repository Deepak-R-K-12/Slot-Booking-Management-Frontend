import axios from "axios";

// The backend address comes from an environment variable.
// If it is not set, the live Render backend is used.
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://slot-booking-management-system.onrender.com";

const api = axios.create({ baseURL: API_BASE_URL });

// Send the JWT with every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired or invalid token sends the user back to the login page
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || "";
    if (err.response?.status === 401 && !url.includes("/api/auth/")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export function errorMessage(err) {
  if (err.response?.data?.message) return err.response.data.message;
  if (err.response) return `Request failed (${err.response.status})`;
  return "Cannot reach the server. It may be waking up, so wait a minute and try again.";
}

export const authApi = {
  login: (data) => api.post("/api/auth/login", data),
  register: (data) => api.post("/api/auth/register", data),
};

export const slotApi = {
  available: () => api.get("/api/slots"),
  all: () => api.get("/api/slots/all"),
  create: (data) => api.post("/api/slots", data),
  setActive: (id, active) =>
    api.patch(`/api/slots/${id}/availability`, null, { params: { active } }),
};

export const bookingApi = {
  book: (slotId) => api.post(`/api/bookings/${slotId}`),
  mine: () => api.get("/api/bookings/my"),
  all: () => api.get("/api/bookings"),
  cancel: (bookingId) => api.patch(`/api/bookings/${bookingId}/cancel`),
};

// A booking only stores the slot id, so slots seen in the list are
// remembered in this browser to show their title and time in the history.
export function rememberSlots(slots) {
  try {
    const cache = JSON.parse(localStorage.getItem("slotCache") || "{}");
    slots.forEach((s) => {
      cache[s.id] = s;
    });
    localStorage.setItem("slotCache", JSON.stringify(cache));
  } catch {
    /* storage unavailable: history simply shows the slot id */
  }
}

export function cachedSlot(id) {
  try {
    return JSON.parse(localStorage.getItem("slotCache") || "{}")[id];
  } catch {
    return undefined;
  }
}

export function dayMonth(value) {
  const d = new Date(value);
  return {
    day: d.getDate(),
    mon: d.toLocaleString("en-IN", { month: "short" }).toUpperCase(),
  };
}

export function formatTime(value) {
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDate(value) {
  return new Date(value).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
