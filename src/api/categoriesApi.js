import axiosClient from "./axiosClient";

const cleanParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));

export const categoriesApi = {
  getAll: (params = {}) => axiosClient.get("/categories", { params: cleanParams(params) }),
  getTree: () => axiosClient.get("/categories/tree"),
  getById: (id) => axiosClient.get(`/categories/${id}`),
  create: (payload) => axiosClient.post("/categories", payload),
  update: (id, payload) => axiosClient.put(`/categories/${id}`, payload),
  delete: (id) => axiosClient.delete(`/categories/${id}`),
};

export default categoriesApi;