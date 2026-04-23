import axiosClient from "./axiosClient";

const cleanParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));

export const reportsApi = {
  lowStock: (warehouseId) => axiosClient.get("/reports/low-stock", { params: { warehouseId } }),
  expirySoon: (daysThreshold = 30) => axiosClient.get("/reports/expiry-soon", { params: { daysThreshold } }),
  stockByWarehouse: () => axiosClient.get("/reports/stock-by-warehouse"),
  inboundOutbound: (dateFrom, dateTo, groupBy = "day", warehouseId) =>
    axiosClient.get("/reports/inbound-outbound", { params: { dateFrom, dateTo, groupBy, warehouseId } }),
  inventoryValue: (warehouseId) => axiosClient.get("/reports/inventory-value", { params: { warehouseId } }),
  topMoving: (dateFrom, dateTo, top = 20) =>
    axiosClient.get("/reports/top-moving", { params: { dateFrom, dateTo, top } }),
  auditTrail: (params = {}) => axiosClient.get("/reports/audit-trail", { params: cleanParams(params) }),
  supplierPerformance: (dateFrom, dateTo) =>
    axiosClient.get("/reports/supplier-performance", { params: { dateFrom, dateTo } }),
};

export default reportsApi;