import axiosClient from "./axiosClient";

export const dashboardApi = {
  getSummary: (warehouseId) => axiosClient.get("/dashboard/summary", { params: { warehouseId } }),
};

export default dashboardApi;