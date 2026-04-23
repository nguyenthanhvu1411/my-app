import purchaseOrdersApi from "./purchaseOrdersApi";
import salesOrdersApi from "./salesOrdersApi";

export const orderApi = {
  // Purchase Orders
  getAllPurchaseOrders: purchaseOrdersApi.getAll,
  getPurchaseOrderById: purchaseOrdersApi.getById,
  createPurchaseOrder: purchaseOrdersApi.create,
  updatePurchaseOrder: purchaseOrdersApi.update,
  deletePurchaseOrder: purchaseOrdersApi.delete,
  confirmPurchaseOrder: purchaseOrdersApi.confirm,
  cancelPurchaseOrder: purchaseOrdersApi.cancel,
  getPurchaseOrderLines: purchaseOrdersApi.getLines,
  addPurchaseOrderLine: purchaseOrdersApi.addLine,
  updatePurchaseOrderLine: purchaseOrdersApi.updateLine,
  deletePurchaseOrderLine: purchaseOrdersApi.deleteLine,
  getPurchaseOrderGoodsReceipts: purchaseOrdersApi.getGoodsReceipts,

  // Sales Orders
  getAllSalesOrders: salesOrdersApi.getAll,
  getSalesOrderById: salesOrdersApi.getById,
  createSalesOrder: salesOrdersApi.create,
  updateSalesOrder: salesOrdersApi.update,
  deleteSalesOrder: salesOrdersApi.delete,
  confirmSalesOrder: salesOrdersApi.confirm,
  cancelSalesOrder: salesOrdersApi.cancel,
  getSalesOrderLines: salesOrdersApi.getLines,
  addSalesOrderLine: salesOrdersApi.addLine,
  updateSalesOrderLine: salesOrdersApi.updateLine,
  deleteSalesOrderLine: salesOrdersApi.deleteLine,
  getSalesOrderPickingOrders: salesOrdersApi.getPickingOrders,
  updateSalesOrderTracking: salesOrdersApi.updateTracking,
};

export default orderApi;
