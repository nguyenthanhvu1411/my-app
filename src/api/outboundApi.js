import axiosClient from "./axiosClient";

const cleanParams = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ""));

export const outboundApi = {
  getAll: async (params = {}) => {
    return await axiosClient.get("/outbound/picking-orders", { params: cleanParams(params) });
  },
  getById: async (id) => {
    return await axiosClient.get(`/outbound/picking-orders/${id}`);
  },
  getLines: async (id) => {
    return await axiosClient.get(`/outbound/picking-orders/${id}/lines`);
  },
  getMyTasks: async () => {
    return await axiosClient.get("/outbound/picking-orders/my-tasks");
  },
  createFromSo: async (soId) => {
    return await axiosClient.post(`/outbound/picking-orders/from-so/${soId}`);
  },
  assign: async (id, assignedTo) => {
    return await axiosClient.post(`/outbound/picking-orders/${id}/assign`, { assignedTo });
  },
  start: async (id) => {
    return await axiosClient.post(`/outbound/picking-orders/${id}/start`);
  },
  confirmPick: async (id, payload) => {
    return await axiosClient.post(`/outbound/picking-orders/${id}/confirm-pick`, payload);
  },
  pack: async (id, payload) => {
    return await axiosClient.post(`/outbound/picking-orders/${id}/pack`, payload);
  },
  ship: async (id) => {
    return await axiosClient.post(`/outbound/picking-orders/${id}/ship`);
  },
  deliver: async (id) => {
    return await axiosClient.post(`/outbound/picking-orders/${id}/deliver`);
  },
  cancel: async (id, reason) => {
    return await axiosClient.post(`/outbound/picking-orders/${id}/cancel`, { reason });
  },
  remove: async (id) => {
    return await axiosClient.delete(`/outbound/picking-orders/${id}`);
  },
};

export default outboundApi;
