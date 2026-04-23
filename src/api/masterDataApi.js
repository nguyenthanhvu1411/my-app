import categoriesApi from "./categoriesApi";
import uomApi from "./uomApi";
import suppliersApi from "./suppliersApi";
import warehousesApi from "./warehousesApi";

export const masterDataApi = {
  
 
    // Categories
  getCategories: categoriesApi.getAll,
  getCategoryTree: categoriesApi.getTree,
  getCategoryById: categoriesApi.getById,
  createCategory: categoriesApi.create,
  updateCategory: categoriesApi.update,
  deleteCategory: categoriesApi.delete,

  // UoM
  getUoms: uomApi.getAll,
  getUomById: uomApi.getById,
  createUom: uomApi.create,
  updateUom: uomApi.update,
  deleteUom: uomApi.delete,

  // Suppliers
  getSuppliers: suppliersApi.getAll,
  getSupplierById: suppliersApi.getById,
  createSupplier: suppliersApi.create,
  updateSupplier: suppliersApi.update,
  deleteSupplier: suppliersApi.delete,
  getSupplierPurchaseOrders: suppliersApi.getPurchaseOrders,
  updateSupplierRating: suppliersApi.updateRating,

  // Warehouses
  getWarehouses: warehousesApi.getAll,
  getWarehouseById: warehousesApi.getById,
  createWarehouse: warehousesApi.create,
  updateWarehouse: warehousesApi.update,
  deleteWarehouse: warehousesApi.delete,
  getWarehouseLocations: warehousesApi.getLocations,
  addWarehouseLocation: warehousesApi.addLocation,
  updateWarehouseLocation: warehousesApi.updateLocation,
  deleteWarehouseLocation: warehousesApi.deleteLocation,
  getWarehouseStockSummary: warehousesApi.getStockSummary,
  getWarehouseCapacity: warehousesApi.getCapacity,
};

export default masterDataApi;
