import axiosClient from "./axiosClient";

const cleanParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));

export const notificationsApi = {
  getAll: (isRead, page = 1, pageSize = 20) =>
    axiosClient.get("/notifications", { params: cleanParams({ isRead, page, pageSize }) }),
  getUnreadCount: () => axiosClient.get("/notifications/unread-count"),
  markRead: (id) => axiosClient.put(`/notifications/${id}/read`),
  markAllRead: () => axiosClient.put("/notifications/read-all"),
  delete: (id) => axiosClient.delete(`/notifications/${id}`),
};

export default notificationsApi;