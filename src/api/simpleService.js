import axiosClient from "./axiosClient";

/**
 * Tách biệt các hàm gọi API ra khỏi giao diện để dễ quản lý và tái sử dụng.
 */
export const inventoryService = {
  // Lấy danh sách tồn kho
  getStock: (params = {}) => {
    return axiosClient.get("/inventory/stock", { params });
  },

  // (Ví dụ) Lấy chi tiết một sản phẩm theo ID
  getProductDetail: (id) => {
    return axiosClient.get(`/inventory/stock/${id}`);
  }
};
