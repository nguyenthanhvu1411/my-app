import axiosClient from "./axiosClient";

const cleanParams = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ""));


export const inventoryApi = {
  getStock: async (params = {}) => {
    return await axiosClient.get("/inventory/stock", { params: cleanParams(params) });
  },
  getProductStockSummary: async (productId) => {
    return await axiosClient.get(`/inventory/stock/${productId}`);
  },
  getStockByLocations: async (productId) => {
    return await axiosClient.get(`/inventory/stock/${productId}/locations`);
  },
  getTransactions: async (params = {}) => {
    return await axiosClient.get("/inventory/transactions", { params: cleanParams(params) });
  },
  getTransactionById: async (id) => {
    return await axiosClient.get(`/inventory/transactions/${id}`);
  },
  adjustStock: async (payload) => {
    return await axiosClient.post("/inventory/adjust", payload);
  },
  getLowStock: async (params = {}) => {
    return await axiosClient.get("/inventory/low-stock", { params: cleanParams(params) });
  },
  getExpirySoon: async (params = {}) => {
    return await axiosClient.get("/inventory/expiry-soon", { params: cleanParams(params) });
  },
  getCycleCounts: async (params = {}) => {
    return await axiosClient.get("/inventory/cycle-count", { params: cleanParams(params) });
  },
  getCycleCountById: async (id) => {
    return await axiosClient.get(`/inventory/cycle-count/${id}`);
  },
  createCycleCount: async (payload) => {
    return await axiosClient.post("/inventory/cycle-count", payload);
  },
  updateCycleCountLines: async (id, lines) => {
    return await axiosClient.put(`/inventory/cycle-count/${id}/lines`, lines);
  },
  approveCycleCount: async (id) => {
    return await axiosClient.post(`/inventory/cycle-count/${id}/approve`);
  },
  cancelCycleCount: async (id) => {
    return await axiosClient.post(`/inventory/cycle-count/${id}/cancel`);
  },
};

export default inventoryApi;
