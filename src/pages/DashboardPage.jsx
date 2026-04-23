import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Badge, StatCard, PageHeader, fmtCurrency, fmtDateTime, fmt } from "../components/ui";
import dashboardApi from "../api/dashboardApi";
import orderApi from "../api/orderApi";
import masterDataApi from "../api/masterDataApi";
import inventoryApi from "../api/inventoryApi";
import { PO_STATUS, SO_STATUS, WH_TYPE, TRANS_TYPE } from "../constants";
import { useNavigate } from "react-router-dom";

const DASHBOARD_PAGE_SIZE = 4;
const TX_PAGE_SIZE = 5;

const getStatusMeta = (map, status) => map?.[status] || map?.[Number(status)] || null;

const toWarehouseTypeLabel = (value) =>
  WH_TYPE?.[value] || WH_TYPE?.[Number(value)] || value || "N/A";

const toTransactionMeta = (value) =>
  TRANS_TYPE?.[value] || TRANS_TYPE?.[Number(value)] || { label: value || "N/A", color: "gray" };

export default function DashboardPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loadedAt, setLoadedAt] = useState(null);

  const subtitle = useMemo(() => {
    if (loading && !loadedAt) {
      return "Đang tải dữ liệu dashboard...";
    }

    if (!loadedAt) {
      return "Chưa có dữ liệu";
    }

    return `Cập nhật thời gian thực - ${fmtDateTime(loadedAt)}`;
  }, [loading, loadedAt]);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      try {
        const [summaryRes, poRes, soRes, whRes, txRes] = await Promise.all([
          dashboardApi.getSummary(),
          orderApi.getAllPurchaseOrders({ page: 1, pageSize: DASHBOARD_PAGE_SIZE }),
          orderApi.getAllSalesOrders({ page: 1, pageSize: DASHBOARD_PAGE_SIZE }),
          masterDataApi.getWarehouses(),
          inventoryApi.getTransactions({ page: 1, pageSize: TX_PAGE_SIZE }),
        ]);

        setSummary(summaryRes?.data || null);
        setPurchaseOrders(poRes?.data?.items || []);
        setSalesOrders(soRes?.data?.items || []);
        setWarehouses(whRes?.data || []);
        setTransactions(txRes?.data?.items || []);
        setLoadedAt(new Date().toISOString());
      } catch (error) {
        toast.error(error?.message || "Không tải được dữ liệu tổng quan");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  return (
    <div>
      <PageHeader title="Tổng quan hệ thống WMS" subtitle={subtitle} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Tổng sản phẩm" value={fmt(summary?.totalSkus || 0)} sub="SKU đang hoạt động" color="blue" icon="📦" />
        <StatCard label="Giá trị tồn kho" value={fmtCurrency(summary?.totalStockValue || 0)} sub="VND" color="green" icon="💰" />
        <StatCard label="PO đang xử lý" value={fmt(summary?.openPOs || 0)} sub="Cần xử lý" color="amber" icon="🛒" />
        <StatCard label="SO đang xử lý" value={fmt(summary?.openSOs || 0)} sub="Cần xử lý" color="purple" icon="🧾" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Cảnh báo tồn thấp" value={fmt(summary?.lowStockCount || 0)} sub="Dưới ngưỡng min" color="red" icon="⚠" />
        <StatCard label="Sắp hết hạn" value={fmt(summary?.expiringSoonCount || 0)} sub="Trong 30 ngày" color="red" icon="⏰" />
        <StatCard label="Nhập kho hôm nay" value={fmt(summary?.todayInboundQty || 0)} sub="Tổng số lượng" color="slate" icon="↓" />
        <StatCard label="Xuất kho hôm nay" value={fmt(summary?.todayOutboundQty || 0)} sub="Tổng số lượng" color="slate" icon="↑" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-700 text-sm">Đơn mua hàng mới nhất</h3>
            <button onClick={() => navigate("/purchase-orders")} className="text-xs text-blue-600 hover:underline">Xem tất cả →</button>
          </div>
          <div className="divide-y divide-slate-50">
            {purchaseOrders.map((po) => {
              const statusMeta = getStatusMeta(PO_STATUS, po.status);

              return (
                <div key={po.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-700">{po.poNumber}</p>
                    <p className="text-xs text-slate-500">{po.supplierName}</p>
                  </div>
                  <div className="text-right">
                    <Badge color={statusMeta?.color || "gray"}>{statusMeta?.label || po.status || "N/A"}</Badge>
                    <p className="text-xs text-slate-500 mt-0.5">{fmtCurrency(po.totalAmount || 0)}</p>
                  </div>
                </div>
              );
            })}
            {purchaseOrders.length === 0 && <div className="px-5 py-6 text-sm text-slate-500">Không có dữ liệu PO</div>}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-700 text-sm">Đơn bán hàng mới nhất</h3>
            <button onClick={() => navigate("/sales-orders")} className="text-xs text-blue-600 hover:underline">Xem tất cả →</button>
          </div>
          <div className="divide-y divide-slate-50">
            {salesOrders.map((so) => {
              const statusMeta = getStatusMeta(SO_STATUS, so.status);

              return (
                <div key={so.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-700">{so.soNumber}</p>
                    <p className="text-xs text-slate-500">{so.customerName}</p>
                  </div>
                  <div className="text-right">
                    <Badge color={statusMeta?.color || "gray"}>{statusMeta?.label || so.status || "N/A"}</Badge>
                    <p className="text-xs text-slate-500 mt-0.5">{fmtCurrency(so.totalAmount || 0)}</p>
                  </div>
                </div>
              );
            })}
            {salesOrders.length === 0 && <div className="px-5 py-6 text-sm text-slate-500">Không có dữ liệu SO</div>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-700 text-sm">Kho hàng</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {warehouses.filter((w) => w.isActive).map((wh) => (
              <div key={wh.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-700">{wh.code}</p>
                  <p className="text-xs text-slate-500">{wh.name}</p>
                </div>
                <Badge color="blue">{toWarehouseTypeLabel(wh.type)}</Badge>
              </div>
            ))}
            {warehouses.length === 0 && <div className="px-5 py-6 text-sm text-slate-500">Không có dữ liệu kho</div>}
          </div>
        </div>

        <div className="col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-700 text-sm">Giao dịch tồn kho gần đây</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {transactions.map((tx) => {
              const txMeta = toTransactionMeta(tx.transactionType);
              const quantity = Number(tx.quantity ?? tx.qty ?? 0);
              const location = tx.fromLocationCode ? `${tx.fromLocationCode} -> ${tx.toLocationCode}` : tx.toLocationCode || "N/A";
              const refNumber = tx.referenceId ? `${tx.referenceType || "Từ"} #${tx.referenceId}` : tx.referenceType || "N/A";

              return (
                <div key={tx.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3">
                    <Badge color={txMeta.color}>{txMeta.label}</Badge>
                    <div>
                      <p className="text-sm font-medium text-slate-700">{tx.productName || tx.productSKU || "N/A"}</p>
                      <p className="text-xs text-slate-500">{location} · {refNumber}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold ${quantity > 0 ? "text-emerald-600" : "text-red-600"}`}>
                      {quantity > 0 ? "+" : ""}{fmt(quantity)}
                    </p>
                    <p className="text-xs text-slate-500">{fmtDateTime(tx.transactionDate || tx.createdAt)}</p>
                  </div>
                </div>
              );
            })}
            {transactions.length === 0 && <div className="px-5 py-6 text-sm text-slate-500">Không có giao dịch</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
