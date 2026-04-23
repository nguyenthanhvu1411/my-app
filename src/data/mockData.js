// ─── Mock Data ────────────────────────────────────────────────────────────────
export const MOCK_STATS = {
  totalProducts: 1284,
  totalWarehouses: 5,
  pendingPO: 23,
  pendingSO: 47,
  lowStock: 18,
  expiryAlert: 9,
  inventoryValue: 4_782_500_000,
  todayReceipts: 12,
  todayIssues: 34,
};

export const MOCK_WAREHOUSES = [
  { id: "1", code: "WH001", name: "Kho Trung Tâm HCM", type: 1, isActive: true, totalArea: 5000, capacity: 12000 },
  { id: "2", code: "WH002", name: "Kho Lạnh Bình Dương", type: 2, isActive: true, totalArea: 2000, capacity: 4000 },
  { id: "3", code: "WH003", name: "Kho Ngoại Quan HN", type: 3, isActive: true, totalArea: 3000, capacity: 8000 },
  { id: "4", code: "WH004", name: "Kho Đà Nẵng", type: 1, isActive: true, totalArea: 1500, capacity: 3500 },
  { id: "5", code: "WH005", name: "Kho Ảo Hệ Thống", type: 4, isActive: false, totalArea: 0, capacity: 0 },
];

export const MOCK_PRODUCTS = [
  { id: "1", sku: "SKU-001", barcode: "8936001001234", productName: "Điện thoại Samsung A55", categoryName: "Điện tử", baseUom: "PCS", qtyOnHand: 450, minStock: 100, unitCost: 8500000, isActive: true, isLotTracked: false },
  { id: "2", sku: "SKU-002", barcode: "8936001005678", productName: "Laptop Dell Inspiron 15", categoryName: "Điện tử", baseUom: "PCS", qtyOnHand: 85, minStock: 200, unitCost: 18500000, isActive: true, isLotTracked: false },
  { id: "3", sku: "SKU-003", barcode: "8936001009012", productName: "Sữa tươi Vinamilk 1L", categoryName: "Thực phẩm", baseUom: "CTN", qtyOnHand: 2400, minStock: 500, unitCost: 450000, isActive: true, isLotTracked: true },
  { id: "4", sku: "SKU-004", barcode: "8936001003456", productName: "Nước rửa tay Lifebuoy", categoryName: "Hóa chất", baseUom: "BOX", qtyOnHand: 320, minStock: 50, unitCost: 180000, isActive: true, isLotTracked: false },
  { id: "5", sku: "SKU-005", barcode: "8936001007890", productName: "Gạo ST25 5kg", categoryName: "Thực phẩm", baseUom: "BAG", qtyOnHand: 1200, minStock: 300, unitCost: 95000, isActive: true, isLotTracked: true },
  { id: "6", sku: "SKU-006", barcode: "8936001002345", productName: "TV LG OLED 55 inch", categoryName: "Điện tử", baseUom: "PCS", qtyOnHand: 32, minStock: 20, unitCost: 25000000, isActive: true, isLotTracked: false },
];

export const MOCK_PO = [
  { id: "1", poNumber: "PO-2025-00023", supplierName: "Samsung Viet Nam", warehouseCode: "WH001", status: 2, orderDate: "2025-04-15", expectedDate: "2025-04-22", totalAmount: 125000000, currencyCode: "VND" },
  { id: "2", poNumber: "PO-2025-00022", supplierName: "Vinamilk Corp", warehouseCode: "WH002", status: 3, orderDate: "2025-04-14", expectedDate: "2025-04-18", totalAmount: 45000000, currencyCode: "VND" },
  { id: "3", poNumber: "PO-2025-00021", supplierName: "Dell EMC Asia", warehouseCode: "WH001", status: 1, orderDate: "2025-04-13", expectedDate: "2025-04-28", totalAmount: 370000000, currencyCode: "VND" },
  { id: "4", poNumber: "PO-2025-00020", supplierName: "LG Electronics", warehouseCode: "WH004", status: 4, orderDate: "2025-04-10", expectedDate: "2025-04-17", totalAmount: 200000000, currencyCode: "VND" },
  { id: "5", poNumber: "PO-2025-00019", supplierName: "Lifebuoy VN", warehouseCode: "WH003", status: 5, orderDate: "2025-04-08", expectedDate: "2025-04-15", totalAmount: 18000000, currencyCode: "VND" },
];

export const MOCK_SO = [
  { id: "1", soNumber: "SO-2025-00047", customerName: "Siêu thị BigC Q10", warehouseCode: "WH001", status: 2, orderDate: "2025-04-18", requiredDate: "2025-04-20", totalAmount: 84500000, trackingNumber: null },
  { id: "2", soNumber: "SO-2025-00046", customerName: "Chuỗi GS25 HCM", warehouseCode: "WH001", status: 5, orderDate: "2025-04-17", requiredDate: "2025-04-19", totalAmount: 23000000, trackingNumber: "GHTK123456789" },
  { id: "3", soNumber: "SO-2025-00045", customerName: "Co.opmart Quận 1", warehouseCode: "WH002", status: 3, orderDate: "2025-04-16", requiredDate: "2025-04-20", totalAmount: 56000000, trackingNumber: null },
  { id: "4", soNumber: "SO-2025-00044", customerName: "Điện Máy Xanh HN", warehouseCode: "WH003", status: 6, orderDate: "2025-04-15", requiredDate: "2025-04-18", totalAmount: 340000000, trackingNumber: "VNPOST987654" },
];

export const MOCK_GR = [
  { id: "1", receiptNumber: "GR-2025-00012", warehouseCode: "WH001", poNumber: "PO-2025-00022", status: 8, expectedDate: "2025-04-18", receivedDate: "2025-04-18" },
  { id: "2", receiptNumber: "GR-2025-00011", warehouseCode: "WH001", poNumber: "PO-2025-00023", status: 4, expectedDate: "2025-04-22", receivedDate: null },
  { id: "3", receiptNumber: "GR-2025-00010", warehouseCode: "WH004", poNumber: "PO-2025-00020", status: 7, expectedDate: "2025-04-17", receivedDate: "2025-04-17" },
];

export const MOCK_INVENTORY = [
  { productId: "1", sku: "SKU-001", productName: "Điện thoại Samsung A55", locationCode: "A-01-R01-B01", warehouseCode: "WH001", lotNumber: null, qtyOnHand: 300, qtyReserved: 50, unitCost: 8500000 },
  { productId: "1", sku: "SKU-001", productName: "Điện thoại Samsung A55", locationCode: "A-01-R01-B02", warehouseCode: "WH001", lotNumber: null, qtyOnHand: 150, qtyReserved: 20, unitCost: 8500000 },
  { productId: "2", sku: "SKU-002", productName: "Laptop Dell Inspiron 15", locationCode: "B-02-R03-B01", warehouseCode: "WH001", lotNumber: null, qtyOnHand: 85, qtyReserved: 10, unitCost: 18500000 },
  { productId: "3", sku: "SKU-003", productName: "Sữa tươi Vinamilk 1L", locationCode: "C-01-R01-B01", warehouseCode: "WH002", lotNumber: "LOT-2025-001", qtyOnHand: 1200, qtyReserved: 200, unitCost: 450000 },
  { productId: "3", sku: "SKU-003", productName: "Sữa tươi Vinamilk 1L", locationCode: "C-01-R01-B02", warehouseCode: "WH002", lotNumber: "LOT-2025-002", qtyOnHand: 1200, qtyReserved: 0, unitCost: 452000 },
];

export const MOCK_NOTIFICATIONS = [
  { id: "1", type: 1, title: "Cảnh báo tồn kho thấp", message: "Laptop Dell Inspiron 15 (SKU-002) tồn kho 85 dưới mức tối thiểu 200", isRead: false, createdAt: "2025-04-18T08:30:00" },
  { id: "2", type: 3, title: "Chờ duyệt PO", message: "PO-2025-00021 từ Dell EMC Asia cần phê duyệt", isRead: false, createdAt: "2025-04-17T14:00:00" },
  { id: "3", type: 2, title: "Cảnh báo hạn sử dụng", message: "9 lô hàng sắp hết hạn trong 30 ngày tới", isRead: false, createdAt: "2025-04-17T09:00:00" },
  { id: "4", type: 4, title: "Nhập kho hoàn tất", message: "GR-2025-00012 từ Vinamilk Corp đã hoàn tất", isRead: true, createdAt: "2025-04-18T07:00:00" },
];

export const MOCK_TRANSFERS = [
  { id: "1", transferNumber: "TX-2025-00008", fromWarehouse: "WH001", toWarehouse: "WH004", productName: "Điện thoại Samsung A55", quantity: 100, status: 3, note: "Bổ sung hàng cho kho Đà Nẵng" },
  { id: "2", transferNumber: "TX-2025-00007", fromWarehouse: "WH002", toWarehouse: "WH001", productName: "Sữa tươi Vinamilk 1L", quantity: 500, status: 4, note: "Điều chuyển nội bộ" },
];

export const MOCK_CYCLE_COUNTS = [
  { id: "1", sessionNumber: "CC-2025-00005", warehouseCode: "WH001", status: 2, createdAt: "2025-04-18", lineCount: 45 },
  { id: "2", sessionNumber: "CC-2025-00004", warehouseCode: "WH002", status: 4, createdAt: "2025-04-15", lineCount: 22 },
];

export const MOCK_TRANSACTIONS = [
  { id: "1", transactionType: 1, productName: "Sữa tươi Vinamilk 1L", location: "WH002 / C-01-R01-B01", quantity: 1200, unitCost: 450000, transactionDate: "2025-04-18T10:30:00", referenceType: "GoodsReceipt", refNumber: "GR-2025-00012" },
  { id: "2", transactionType: 2, productName: "Điện thoại Samsung A55", location: "WH001 / A-01-R01-B01", quantity: -50, unitCost: 8500000, transactionDate: "2025-04-18T09:15:00", referenceType: "PickingOrder", refNumber: "PK-2025-00046" },
  { id: "3", transactionType: 3, productName: "Điện thoại Samsung A55", location: "WH001 → WH004", quantity: 100, unitCost: 8500000, transactionDate: "2025-04-17T16:00:00", referenceType: "TransferOrder", refNumber: "TX-2025-00008" },
  { id: "4", transactionType: 4, productName: "Laptop Dell Inspiron 15", location: "WH001 / B-02-R03-B01", quantity: 5, unitCost: 18500000, transactionDate: "2025-04-17T11:00:00", referenceType: "Adjustment", refNumber: "ADJ-2025-00003" },
];