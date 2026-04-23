export const PO_STATUS = {
  1: { label: "Nháp", color: "gray" },
  2: { label: "Đã duyệt", color: "blue" },
  3: { label: "Đang nhận", color: "amber" },
  4: { label: "Nhận đủ", color: "green" },
  5: { label: "Đã hủy", color: "red" },
};

export const SO_STATUS = {
  1: { label: "Nháp", color: "gray" },
  2: { label: "Đã duyệt", color: "blue" },
  3: { label: "Pick 1 phần", color: "amber" },
  4: { label: "Pick đủ", color: "teal" },
  5: { label: "Đã xuất", color: "purple" },
  6: { label: "Đã giao", color: "green" },
  7: { label: "Đã hủy", color: "red" },
};

export const GR_STATUS = { 1: "Nháp", 2: "Đang nhận", 3: "Chờ QC", 4: "QC đạt", 5: "QC lỗi", 6: "Putaway", 7: "Chờ duyệt", 8: "Hoàn tất", 9: "Đã hủy" };
export const GR_STATUS_COLOR = { 1: "gray", 2: "blue", 3: "amber", 4: "teal", 5: "red", 6: "purple", 7: "amber", 8: "green", 9: "red" };

export const TX_STATUS = { 1: "Created", 2: "Approved", 3: "In Transit", 4: "Completed", 5: "Cancelled" };
export const TX_STATUS_COLOR = { 1: "gray", 2: "blue", 3: "amber", 4: "green", 5: "red" };

export const CC_STATUS = { 1: "Chờ", 2: "Đang kiểm", 3: "Đã đếm", 4: "Đã duyệt", 5: "Đã hủy" };
export const CC_STATUS_COLOR = { 1: "gray", 2: "blue", 3: "amber", 4: "green", 5: "red" };

export const TRANS_TYPE = {
  1: { label: "Nhập kho", color: "green" },
  2: { label: "Xuất kho", color: "red" },
  3: { label: "Chuyển kho", color: "blue" },
  4: { label: "Điều chỉnh", color: "amber" },
  5: { label: "Kiểm kê", color: "purple" },
};

export const WH_TYPE = { 1: "Standard", 2: "Cold Storage", 3: "Bonded", 4: "Virtual" };

export const NOTIF_TYPE_ICON = { 1: "⚠", 2: "⏰", 3: "📋", 4: "✓", 5: "ℹ" };
export const NOTIF_TYPE_COLOR = { 1: "amber", 2: "red", 3: "blue", 4: "green", 5: "gray" };

export const NAV_ITEMS = [
  { key: "dashboard", label: "Tổng quan", icon: "◼" },
  { key: "warehouses", label: "Quản lý kho", icon: "🏭" },
  { key: "products", label: "Sản phẩm", icon: "📦" },
  { key: "categories", label: "Danh mục", icon: "🗂" },
  { key: "inventory", label: "Tồn kho", icon: "📊" },
  { key: "inbound", label: "Nhập kho", icon: "↓" },
  { key: "outbound", label: "Xuất kho", icon: "↑" },
  { key: "transfer", label: "Chuyển kho", icon: "⇄" },
  { key: "cycle-count", label: "Kiểm kê", icon: "🔍" },
  { key: "purchase-orders", label: "Đơn mua hàng", icon: "🛒" },
  { key: "sales-orders", label: "Đơn bán hàng", icon: "🧾" },
  { key: "transactions", label: "Lịch sử GD", icon: "📝" },
  { key: "reports", label: "Báo cáo", icon: "📈" },
  { key: "users", label: "Người dùng", icon: "👤" },
];
