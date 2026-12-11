import { localToday } from '@sushi/shared';
import { apiBase } from './apiBase.js';

// The desktop app loads the UI from a file, so the API's cookie cannot reach
// it; there the session token is kept here and sent as a header instead.
const TOKEN_KEY = 'sushi.token';
const desktop = () => Boolean(globalThis.window?.sushiDesktop);
function storedToken() {
  try {
    return desktop() ? localStorage.getItem(TOKEN_KEY) : null;
  } catch {
    return null;
  }
}
export function keepToken(token) {
  try {
    if (!desktop()) return;
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage blocked: the person signs in again next time.
  }
}

// Fired when the server cannot be reached, and again once it answers.
export const CONNECTION = 'sushi:connection';
let reachable = true;
function setReachable(value) {
  if (value === reachable) return;
  reachable = value;
  globalThis.window?.dispatchEvent(new CustomEvent(CONNECTION, { detail: { online: value } }));
}

// Fired when the server says the session is gone, so the app can show sign-in.
export const SIGNED_OUT = 'sushi:signed-out';

async function request(path, { method = 'GET', body } = {}) {
  const headers = body === undefined ? {} : { 'content-type': 'application/json' };
  const token = storedToken();
  if (token) headers.authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(`${apiBase()}/api${path}`, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    setReachable(false);
    throw new Error('Cannot reach the server.');
  }
  setReachable(true);
  if (res.status === 401 && !path.startsWith('/auth/')) globalThis.window?.dispatchEvent(new Event(SIGNED_OUT));
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.error ?? `Request failed (${res.status})`);
    error.fields = data?.fields;
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}

export const api = {
  signInList: () => request('/auth/staff'),
  me: () => request('/auth/me'),
  setupOwner: (data) => request('/auth/setup', { method: 'POST', body: data }),
  signIn: (staffId, pin) => request('/auth/login', { method: 'POST', body: { staffId, pin } }),
  signOut: () => request('/auth/logout', { method: 'POST' }),
  listIngredients: () => request('/ingredients'),
  createIngredient: (data) => request('/ingredients', { method: 'POST', body: data }),
  updateIngredient: (id, data) => request(`/ingredients/${id}`, { method: 'PUT', body: data }),
  deleteIngredient: (id) => request(`/ingredients/${id}`, { method: 'DELETE' }),
  getStock: () => request('/stock'),
  getCosts: () => request('/costs'),
  getShoppingList: () => request('/shopping-list'),
  listExpiring: () => request(`/expiring?today=${localToday()}`),
  listCounts: () => request('/counts'),
  createCount: (data) => request('/counts', { method: 'POST', body: data }),
  listDeliveries: () => request('/deliveries'),
  getDelivery: (id) => request(`/deliveries/${id}`),
  createDelivery: (data) => request('/deliveries', { method: 'POST', body: data }),
  listWaste: () => request('/waste'),
  createWaste: (data) => request('/waste', { method: 'POST', body: data }),
  deleteWaste: (id) => request(`/waste/${id}`, { method: 'DELETE' }),
  listMenu: () => request('/menu'),
  getMenuItem: (id) => request(`/menu/${id}`),
  createMenuItem: (data) => request('/menu', { method: 'POST', body: data }),
  updateMenuItem: (id, data) => request(`/menu/${id}`, { method: 'PUT', body: data }),
  deleteMenuItem: (id) => request(`/menu/${id}`, { method: 'DELETE' }),
  setRecipe: (id, lines) => request(`/menu/${id}/recipe`, { method: 'PUT', body: { lines } }),
  listSales: () => request('/sales'),
  // 404 means nothing is logged for that day yet.
  getSales: (date) =>
    request(`/sales/${date}`).catch((err) => (err.message.startsWith('No sales') ? null : Promise.reject(err))),
  saveSales: (date, lines) => request(`/sales/${date}`, { method: 'PUT', body: { lines } }),
  getVariance: (countId) => request(`/counts/${countId}/variance`),
  getReport: ({ from, to }) => request(`/reports?from=${from}&to=${to}&offset=${new Date().getTimezoneOffset()}`),
  listStaff: () => request('/staff'),
  createStaff: (data) => request('/staff', { method: 'POST', body: data }),
  updateStaff: (id, data) => request(`/staff/${id}`, { method: 'PUT', body: data }),
  listActivity: ({ type, staffId, before } = {}) => {
    const query = new URLSearchParams({ limit: '50' });
    if (type) query.set('type', type);
    if (staffId) query.set('staffId', staffId);
    if (before) query.set('before', String(before));
    return request(`/activity?${query}`);
  },
  listSuppliers: () => request('/suppliers'),
  createSupplier: (data) => request('/suppliers', { method: 'POST', body: data }),
  updateSupplier: (id, data) => request(`/suppliers/${id}`, { method: 'PUT', body: data }),
  deleteSupplier: (id) => request(`/suppliers/${id}`, { method: 'DELETE' }),
};
