import axiosClient from "./axiosClient";

const cleanParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));

export const purchaseOrdersApi = {
  getAll: (params = {}) => axiosClient.get("/purchase-orders", { params: cleanParams(params) }),
  getById: (id) => axiosClient.get(`/purchase-orders/${id}`),
  create: (payload) => axiosClient.post("/purchase-orders", payload),
  update: (id, payload) => axiosClient.put(`/purchase-orders/${id}`, payload),
  delete: (id) => axiosClient.delete(`/purchase-orders/${id}`),
  confirm: (id) => axiosClient.post(`/purchase-orders/${id}/confirm`),
  cancel: (id, reason) => axiosClient.post(`/purchase-orders/${id}/cancel`, { reason }),
  getLines: (id) => axiosClient.get(`/purchase-orders/${id}/lines`),
  addLine: (id, payload) => axiosClient.post(`/purchase-orders/${id}/lines`, payload),
  updateLine: (id, lineId, payload) => axiosClient.put(`/purchase-orders/${id}/lines/${lineId}`, payload),
  deleteLine: (id, lineId) => axiosClient.delete(`/purchase-orders/${id}/lines/${lineId}`),
  getGoodsReceipts: (id) => axiosClient.get(`/purchase-orders/${id}/goods-receipts`),
};

export default purchaseOrdersApi;