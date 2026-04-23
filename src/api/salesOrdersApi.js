import axiosClient from "./axiosClient";

const cleanParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));

export const salesOrdersApi = {
  getAll: (params = {}) => axiosClient.get("/sales-orders", { params: cleanParams(params) }),
  getById: (id) => axiosClient.get(`/sales-orders/${id}`),
  create: (payload) => axiosClient.post("/sales-orders", payload),
  update: (id, payload) => axiosClient.put(`/sales-orders/${id}`, payload),
  delete: (id) => axiosClient.delete(`/sales-orders/${id}`),
  confirm: (id) => axiosClient.post(`/sales-orders/${id}/confirm`),
  cancel: (id, reason) => axiosClient.post(`/sales-orders/${id}/cancel`, { reason }),
  getLines: (id) => axiosClient.get(`/sales-orders/${id}/lines`),
  addLine: (id, payload) => axiosClient.post(`/sales-orders/${id}/lines`, payload),
  updateLine: (id, lineId, payload) => axiosClient.put(`/sales-orders/${id}/lines/${lineId}`, payload),
  deleteLine: (id, lineId) => axiosClient.delete(`/sales-orders/${id}/lines/${lineId}`),
  getPickingOrders: (id) => axiosClient.get(`/sales-orders/${id}/picking-orders`),
  updateTracking: (id, trackingInfo) => axiosClient.patch(`/sales-orders/${id}/tracking`, trackingInfo),
};

export default salesOrdersApi;