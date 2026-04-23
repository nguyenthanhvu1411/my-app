import axiosClient from "./axiosClient";

const cleanParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));

export const transferApi = {
  getAll: (params = {}) => axiosClient.get("/transfer", { params: cleanParams(params) }),
  getById: (id) => axiosClient.get(`/transfer/${id}`),
  create: (payload) => axiosClient.post("/transfer", payload),
  update: (id, payload) => axiosClient.put(`/transfer/${id}`, payload),
  delete: (id) => axiosClient.delete(`/transfer/${id}`),
  approve: (id) => axiosClient.post(`/transfer/${id}/approve`),
  start: (id) => axiosClient.post(`/transfer/${id}/start`),
  confirmTransfer: (id) => axiosClient.post(`/transfer/${id}/confirm-transfer`),
  cancel: (id, reason) => axiosClient.post(`/transfer/${id}/cancel`, { reason }),
};

export default transferApi;