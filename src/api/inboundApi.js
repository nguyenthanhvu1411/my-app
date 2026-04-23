import axiosClient from "./axiosClient";

const cleanParams = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ""));

export const inboundApi = {
  getAll: async (params = {}) => {
    return await axiosClient.get("/inbound/receipts", { params: cleanParams(params) });
  },
  getById: async (id) => {
    return await axiosClient.get(`/inbound/receipts/${id}`);
  },
  getLines: async (id) => {
    return await axiosClient.get(`/inbound/receipts/${id}/lines`);
  },
  create: async (payload) => {
    return await axiosClient.post("/inbound/receipts", payload);
  },
  createFromPo: async (poId) => {
    return await axiosClient.post(`/inbound/receipts/from-po/${poId}`);
  },
  update: async (id, payload) => {
    return await axiosClient.put(`/inbound/receipts/${id}`, payload);
  },
  updateLine: async (id, lineId, payload) => {
    return await axiosClient.put(`/inbound/receipts/${id}/lines/${lineId}`, payload);
  },
  receive: async (id, lines) => {
    return await axiosClient.put(`/inbound/receipts/${id}/receive`, lines);
  },
  getPutAwaySuggestion: async (id) => {
    return await axiosClient.get(`/inbound/receipts/${id}/putaway-suggestion`);
  },
  confirmPutAway: async (id, payload) => {
    return await axiosClient.post(`/inbound/receipts/${id}/putaway`, payload);
  },
  startReceiving: async (id) => {
    return await axiosClient.post(`/inbound/receipts/${id}/start-receiving`);
  },
  submitQc: async (id) => {
    return await axiosClient.post(`/inbound/receipts/${id}/submit-qc`);
  },
  recordQc: async (id, payload) => {
    return await axiosClient.post(`/inbound/receipts/${id}/qc`, payload);
  },
  approve: async (id) => {
    return await axiosClient.post(`/inbound/receipts/${id}/approve`);
  },
  cancel: async (id, reason) => {
    return await axiosClient.post(`/inbound/receipts/${id}/cancel`, { reason });
  },
  remove: async (id) => {
    return await axiosClient.delete(`/inbound/receipts/${id}`);
  },
};

export default inboundApi;
