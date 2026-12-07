import { SITE } from "../site/config";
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

/** Website selected in the back-office ("" = all). Sent as ?site= on every admin call, so lists, figures
    and new records (leads, quotes, appointments, expenses, settings…) always belong to that website. */
export const SITE_FILTER_KEY = "voltcare_site_filter";
function withAdminSite(path) {
  if (!path.startsWith("/api/admin") || /[?&]site=/.test(path)) return path;
  let s = "";
  try { s = localStorage.getItem(SITE_FILTER_KEY) || ""; } catch { /* ignore */ }
  return s ? `${path}${path.includes("?") ? "&" : "?"}site=${encodeURIComponent(s)}` : path;
}

async function request(path, { method = "GET", body, admin = false } = {}) {
  if (admin) path = withAdminSite(path);
  const headers = { "Content-Type": "application/json", "X-Site": SITE.slug };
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
  adminReprocess: (id, transcribe = false) => request(`/api/admin/calls/${id}/reprocess?transcribe=${transcribe}`, { method: "POST", admin: true }),
  adminCallAudio: async (id) => {
    const res = await fetch(`${BASE}/api/admin/calls/${id}/audio`, { headers: { Authorization: `Bearer ${auth.token}` } });
    if (!res.ok) throw new Error("Enregistrement indisponible");
    return URL.createObjectURL(await res.blob());
  },
  adminDiagnostics: () => request("/api/admin/diagnostics", { admin: true }),
  adminDiagnosticStatus: (id, status) => request(`/api/admin/diagnostics/${id}`, { method: "PATCH", body: { status }, admin: true }),
  adminContacts: () => request("/api/admin/contacts", { admin: true }),
  adminContactStatus: (id, status) => request(`/api/admin/contacts/${id}`, { method: "PATCH", body: { status }, admin: true }),
  adminOrders: (params) => request(`/api/admin/orders${qs(params)}`, { admin: true }),
  adminOrderStatus: (id, status) => request(`/api/admin/orders/${id}`, { method: "PATCH", body: { status }, admin: true }),
  adminProducts: () => request("/api/admin/products", { admin: true }),
  adminPatchProduct: (id, body) => request(`/api/admin/products/${id}`, { method: "PATCH", body, admin: true }),
};

// ---- back office (CRM, devis/factures, agenda, mail, finances…)
const A = (path, opts = {}) => request(`/api/admin${path}`, { ...opts, admin: true });
export const bo = {
  sites: () => request("/api/sites"),
  overview: (params) => A(`/overview${qs(params)}`),
  analytics: (params) => A(`/analytics${qs(params)}`),
  search: (q) => A(`/search${qs({ q })}`),
  leads: (params) => A(`/leads${qs(params)}`),
  lead: (id) => A(`/leads/${id}`),
  createLead: (body) => A("/leads", { method: "POST", body }),
  patchLead: (id, body) => A(`/leads/${id}`, { method: "PATCH", body }),
  addNote: (id, text) => A(`/leads/${id}/notes`, { method: "POST", body: { text } }),
  documents: (params) => A(`/documents${qs(params)}`),
  document: (id) => A(`/documents/${id}`),
  createDocument: (body) => A("/documents", { method: "POST", body }),
  updateDocument: (id, body) => A(`/documents/${id}`, { method: "PUT", body }),
  sendDocument: (id, body) => A(`/documents/${id}/send`, { method: "POST", body }),
  acceptQuote: (id, create_invoice) => A(`/documents/${id}/accept`, { method: "POST", body: { create_invoice } }),
  refuseQuote: (id) => A(`/documents/${id}/refuse`, { method: "POST" }),
  payInvoice: (id) => A(`/documents/${id}/pay`, { method: "POST" }),
  appointments: (params) => A(`/appointments${qs(params)}`),
  createAppointment: (body) => A("/appointments", { method: "POST", body }),
  patchAppointment: (id, body) => A(`/appointments/${id}`, { method: "PATCH", body }),
  deleteAppointment: (id) => A(`/appointments/${id}`, { method: "DELETE" }),
  mail: (folder) => A(`/mail${qs({ folder })}`),
  readMail: (id) => A(`/mail/${id}`),
  sendMail: (body) => A("/mail", { method: "POST", body }),
  chats: (params) => A(`/chats${qs(params)}`),
  finances: (params) => A(`/finances${qs(params)}`),
  addExpense: (body) => A("/expenses", { method: "POST", body }),
  vehicles: () => A("/vehicles"),
  toggleBrand: (id, is_active) => A(`/vehicles/brands/${id}`, { method: "PATCH", body: { is_active } }),
  toggleModel: (id, is_active) => A(`/vehicles/models/${id}`, { method: "PATCH", body: { is_active } }),
  settings: () => A("/settings"),
  saveSettings: (body) => A("/settings", { method: "PUT", body }),
};
