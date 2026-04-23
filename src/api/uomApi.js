import axiosClient from "./axiosClient";

const cleanParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));

export const uomApi = {
  getAll: (params = {}) => axiosClient.get("/uom", { params: cleanParams(params) }),
  getById: (id) => axiosClient.get(`/uom/${id}`),
  create: (payload) => axiosClient.post("/uom", payload),
  update: (id, payload) => axiosClient.put(`/uom/${id}`, payload),
  delete: (id) => axiosClient.delete(`/uom/${id}`),
};

export default uomApi;