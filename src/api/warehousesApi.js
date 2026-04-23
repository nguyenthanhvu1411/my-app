import axiosClient from "./axiosClient";

const cleanParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));

export const warehousesApi = {
  getAll: () => axiosClient.get("/warehouses"),
  getById: (id) => axiosClient.get(`/warehouses/${id}`),
  create: (payload) => axiosClient.post("/warehouses", payload),
  update: (id, payload) => axiosClient.put(`/warehouses/${id}`, payload),
  delete: (id) => axiosClient.delete(`/warehouses/${id}`),
  getLocations: (warehouseId, zone) =>
    axiosClient.get(`/warehouses/${warehouseId}/locations`, { params: { zone } }),
  getLocation: (warehouseId, locationId) =>
    axiosClient.get(`/warehouses/${warehouseId}/locations/${locationId}`),
  addLocation: (warehouseId, payload) =>
    axiosClient.post(`/warehouses/${warehouseId}/locations`, payload),
  updateLocation: (warehouseId, locationId, payload) =>
    axiosClient.put(`/warehouses/${warehouseId}/locations/${locationId}`, payload),
  deleteLocation: (warehouseId, locationId) =>
    axiosClient.delete(`/warehouses/${warehouseId}/locations/${locationId}`),
  getStockSummary: (warehouseId) => axiosClient.get(`/warehouses/${warehouseId}/stock-summary`),
  getCapacity: (warehouseId) => axiosClient.get(`/warehouses/${warehouseId}/capacity`),
};

export default warehousesApi;