import { localToday } from '@sushi/shared';
import { apiBase } from './apiBase.js';

async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${apiBase()}/api${path}`, {
    method,
    headers: body === undefined ? {} : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.error ?? `Request failed (${res.status})`);
    error.fields = data?.fields;
    throw error;
  }
  return data;
}

export const api = {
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
  listSuppliers: () => request('/suppliers'),
  createSupplier: (data) => request('/suppliers', { method: 'POST', body: data }),
  updateSupplier: (id, data) => request(`/suppliers/${id}`, { method: 'PUT', body: data }),
  deleteSupplier: (id) => request(`/suppliers/${id}`, { method: 'DELETE' }),
};
