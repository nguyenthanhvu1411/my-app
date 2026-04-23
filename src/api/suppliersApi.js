import axiosClient from "./axiosClient";

const cleanParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));

export const suppliersApi = {
  getAll: (params = {}) => axiosClient.get("/suppliers", { params: cleanParams(params) }),
  getById: (id) => axiosClient.get(`/suppliers/${id}`),
  create: (payload) => axiosClient.post("/suppliers", payload),
  update: (id, payload) => axiosClient.put(`/suppliers/${id}`, payload),
  delete: (id) => axiosClient.delete(`/suppliers/${id}`),
  getPurchaseOrders: (id, page = 1, pageSize = 20) =>
    axiosClient.get(`/suppliers/${id}/purchase-orders`, { params: { page, pageSize } }),
  updateRating: (id, rating) => axiosClient.patch(`/suppliers/${id}/rating`, { rating }),
};

export default suppliersApi;