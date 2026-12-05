// Small fetch wrapper around the FastAPI backend.
const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const TOKEN_KEY = "voltcare_token";

export const auth = {
  get token() {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set(token) {
    try { token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
  },
};

async function request(path, { method = "GET", body, admin = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (admin && auth.token) headers.Authorization = `Bearer ${auth.token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    let msg = data.detail || `Erreur ${res.status}`;
    if (Array.isArray(msg)) msg = msg.map((d) => `${d.loc?.slice(-1)[0]} : ${d.msg}`).join(" · ");
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return data;
}

const qs = (params = {}) => {
  const p = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "");
  return p.length ? "?" + new URLSearchParams(p).toString() : "";
};

export const api = {
  // catalog
  stats: () => request("/api/stats"),
  brands: (q) => request(`/api/brands${qs({ q })}`),
  brandModels: (slug) => request(`/api/brands/${slug}/models`),
  searchModels: (q) => request(`/api/models/search${qs({ q })}`),
  model: (slug) => request(`/api/models/${slug}`),
  modelProducts: (id) => request(`/api/models/${id}/products`),
  symptoms: () => request("/api/symptoms"),
  faultCodes: (q) => request(`/api/fault-codes${qs({ q })}`),
  guides: (category) => request(`/api/guides${qs({ category })}`),
  guide: (slug) => request(`/api/guides/${slug}`),
  // shop
  products: (params) => request(`/api/products${qs(params)}`),
  product: (slug) => request(`/api/products/${slug}`),
  createOrder: (body) => request("/api/orders", { method: "POST", body }),
  trackOrder: (ref, email) => request(`/api/orders/${ref}${qs({ email })}`),
  // diagnostic & contact
  runDiagnostic: (body) => request("/api/diagnostics", { method: "POST", body }),
  diagnostic: (ref) => request(`/api/diagnostics/${ref}`),
  diagnosticContact: (ref, body) => request(`/api/diagnostics/${ref}/contact`, { method: "POST", body }),
  contact: (body) => request("/api/contact", { method: "POST", body }),
  // AI assistant (web channel)
  assistantStart: () => request("/api/calls/web/start", { method: "POST", body: {} }),
  assistantSend: (sid, message) => request(`/api/calls/web/${sid}/message`, { method: "POST", body: { message } }),
  assistantEnd: (sid) => request(`/api/calls/web/${sid}/end`, { method: "POST" }),
  // admin
  login: (email, password) => request("/api/auth/login", { method: "POST", body: { email, password } }),
  me: () => request("/api/auth/me", { admin: true }),
  adminStats: () => request("/api/admin/stats", { admin: true }),
  adminCalls: (params) => request(`/api/admin/calls${qs(params)}`, { admin: true }),
  adminCall: (id) => request(`/api/admin/calls/${id}`, { admin: true }),
  adminReprocess: (id) => request(`/api/admin/calls/${id}/reprocess`, { method: "POST", admin: true }),
  adminDiagnostics: () => request("/api/admin/diagnostics", { admin: true }),
  adminDiagnosticStatus: (id, status) => request(`/api/admin/diagnostics/${id}`, { method: "PATCH", body: { status }, admin: true }),
  adminContacts: () => request("/api/admin/contacts", { admin: true }),
  adminContactStatus: (id, status) => request(`/api/admin/contacts/${id}`, { method: "PATCH", body: { status }, admin: true }),
  adminOrders: () => request("/api/admin/orders", { admin: true }),
  adminOrderStatus: (id, status) => request(`/api/admin/orders/${id}`, { method: "PATCH", body: { status }, admin: true }),
  adminProducts: () => request("/api/admin/products", { admin: true }),
  adminPatchProduct: (id, body) => request(`/api/admin/products/${id}`, { method: "PATCH", body, admin: true }),
};
