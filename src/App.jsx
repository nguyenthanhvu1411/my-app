import { useEffect, useMemo, useState } from "react";
import { Toaster } from "react-hot-toast";
import notificationsApi from "./api/notificationsApi";

import AuthPage from "./pages/AuthPage";
import { AppLayout } from "./layouts/AppLayout";

// Feature Components (Enterprise Level)
import InventoryDashboard from "./features/inventory/InventoryDashboard";
import PickingExecution from "./features/outbound/PickingExecution";
import GoodsReceiptProcess from "./features/inbound/GoodsReceiptProcess";

// Existing Pages
import DashboardPage from "./pages/DashboardPage";
import WarehousesPage from "./pages/WarehousesPage";
import ProductsPage from "./pages/ProductsPage";
import InboundPage from "./pages/InboundPage";
import {CycleCountPage} from "./pages/CycleCountPage";
import {OutboundPage} from "./pages/OutboundPage";
import {TransferPage} from "./pages/TransferPage";
import PurchaseOrdersPage from "./pages/orders/PurchaseOrdersPage";
import SalesOrdersPage from "./pages/orders/SalesOrdersPage";
import { TransactionsPage, ReportsPage, UsersPage } from "./pages/AdminPages";
import CategoriesPage from "./pages/CategoriesPage";
import SuppliersPage from "./pages/SuppliersPage";
import UomPage from "./pages/UomPage";

import { Routes, Route, Navigate } from "react-router-dom";

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem("wms_token"));
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);

  const displayedNotifications = useMemo(() => notifications.slice(0, 20), [notifications]);

  const loadNotifications = async () => {
    try {
      const [listRes, unreadRes] = await Promise.all([
        notificationsApi.getAll(undefined, 1, 20),
        notificationsApi.getUnreadCount(),
      ]);

      setNotifications(listRes?.data?.items || []);
      setUnread(unreadRes?.data || 0);
    } catch {
      setNotifications([]);
      setUnread(0);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    loadNotifications();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <AuthPage onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      await loadNotifications();
    } catch {
      // keep UI usable even when API fails
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("wms_token");
    localStorage.removeItem("wms_refreshToken");
    localStorage.removeItem("wms_user");
    setIsAuthenticated(false);
  };

  return (
    <AppLayout onLogout={handleLogout}>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/warehouses" element={<WarehousesPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/inventory" element={<InventoryDashboard />} />
        <Route path="/inbound" element={<InboundPage />} />
        <Route path="/outbound" element={<OutboundPage />} />
        <Route path="/purchase-orders" element={<PurchaseOrdersPage />} />
        <Route path="/sales-orders" element={<SalesOrdersPage />} />
        <Route path="/operations/picking" element={<PickingExecution />} />
        <Route path="/operations/transfers" element={<TransferPage />} />
        <Route path="/operations/cycle-count" element={<CycleCountPage />} />
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/suppliers" element={<SuppliersPage />} />
        <Route path="/uom" element={<UomPage />} />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}

export default App;
