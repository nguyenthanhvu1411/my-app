import React, { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DataTable } from "../../components/DataTable";
import { StatusBadge } from "../../components/StatusBadge";
import inventoryApi from "../../api/inventoryApi";
import masterDataApi from "../../api/masterDataApi";
import productApi from "../../api/productApi";
import { fmt } from "../../utils/formatters";
import { Modal, Select, Input, Btn } from "../../components/ui";
import toast from "react-hot-toast";

export default function InventoryDashboard() {
  const queryClient = useQueryClient();

  // ================= STATE =================
  const [params, setParams] = useState({
    page: 1,
    pageSize: 20,
    warehouseId: "",
    search: "",
  });

  const [showAdjModal, setShowAdjModal] = useState(false);
  const [adjSaving, setAdjSaving] = useState(false);

  const [editingRow, setEditingRow] = useState(null);

  const [products, setProducts] = useState([]);
  const [locations, setLocations] = useState([]);

  const [adjForm, setAdjForm] = useState({
    warehouseId: "",
    productId: "",
    locationId: "",
    quantity: "",
    adjustmentType: "Increment",
    reason: "",
  });

  const [editForm, setEditForm] = useState({
    quantity: "",
    reason: "",
  });

  // ================= QUERY =================
  const { data: stockRes, isLoading } = useQuery({
    queryKey: ["inventory-stock", params],
    queryFn: () => inventoryApi.getStock(params),
  });

  const { data: warehouses } = useQuery({
    queryKey: ["warehouses"],
    queryFn: masterDataApi.getWarehouses,
  });

  const stockData = stockRes?.data?.items || [];

  const pagination = {
    page: params.page,
    pageSize: params.pageSize,
    total: stockRes?.data?.totalCount || 0,
  };

  // ================= LOAD =================
  useEffect(() => {
    productApi.list({ page: 1, pageSize: 100 })
      .then(res => setProducts(res?.data?.items || []));
  }, []);

  const loadLocations = async (warehouseId) => {
    if (!warehouseId) return;
    const res = await masterDataApi.getWarehouseLocations(warehouseId);
    setLocations(res?.data || []);
  };

  const handleAdjChange = (field, value) => {
    setAdjForm(prev => {
      const updated = { ...prev, [field]: value };
      if (field === "warehouseId") {
        loadLocations(value);
        updated.locationId = "";
      }
      return updated;
    });
  };

  // ================= ADJUST STOCK =================
  const handleAdjust = async () => {
    if (!adjForm.productId || !adjForm.locationId || !adjForm.quantity) {
      toast.error("Thiếu dữ liệu");
      return;
    }

    setAdjSaving(true);

    try {
      const qty = Number(adjForm.quantity);

      const finalQty =
        adjForm.adjustmentType === "Decrement" ? -qty :
        adjForm.adjustmentType === "Increment" ? qty :
        qty;

      await inventoryApi.adjustStock({
        productId: Number(adjForm.productId),
        locationId: Number(adjForm.locationId),
        adjustmentQty: finalQty,
        lotNumber: null,
        expiryDate: null,
        reason: adjForm.reason || "Manual Adjustment",
      });

      toast.success("Điều chỉnh thành công");

      setShowAdjModal(false);

      queryClient.invalidateQueries(["inventory-stock"]);

    } catch (err) {
      toast.error("Lỗi điều chỉnh");
    } finally {
      setAdjSaving(false);
    }
  };

  // ================= EDIT ROW =================
  const handleEditSubmit = async () => {
    try {
      const qty = Number(editForm.quantity);

      if (editingRow.qtyOnHand + qty < 0) {
        toast.error("Không đủ tồn");
        return;
      }

      await inventoryApi.adjustStock({
        productId: editingRow.productId,
        locationId: editingRow.locationId,
        lotNumber: editingRow.lotNumber || null,
        expiryDate: editingRow.expiryDate || null,
        adjustmentQty: qty,
        reason: editForm.reason || "Stock correction",
      });

      toast.success("Cập nhật thành công");

      setEditingRow(null);

      queryClient.invalidateQueries(["inventory-stock"]);

    } catch {
      toast.error("Lỗi cập nhật");
    }
  };

  // ================= TABLE =================
  const columns = [
    { key: "productSKU", label: "SKU" },
    { key: "productName", label: "Tên sản phẩm" },
    { key: "warehouseName", label: "Kho" },
    { key: "locationCode", label: "Vị trí" },

    {
      key: "qtyOnHand",
      label: "Tồn",
      render: v => fmt(v),
    },
    {
      key: "qtyReserved",
      label: "Giữ",
      render: v => fmt(v),
    },
    {
      key: "qtyAvailable",
      label: "Khả dụng",
      render: (_, r) =>
        fmt((r.qtyOnHand || 0) - (r.qtyReserved || 0)),
    },
    {
      key: "status",
      label: "Cảnh báo",
      render: (_, r) => {
        const avail = (r.qtyOnHand || 0) - (r.qtyReserved || 0);
        return avail <= 0
          ? <StatusBadge status="LowStock" />
          : <span>-</span>;
      }
    },
    {
      key: "action",
      label: "Thao tác",
      render: (_, row) => (
        <button
          className="text-blue-600 font-bold"
          onClick={() => {
            setEditingRow(row);
            setEditForm({
              quantity: "",
              reason: "Stock correction",
            });
          }}
        >
          Cập nhật
        </button>
      )
    }
  ];

  // ================= UI =================
  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Inventory</h1>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded"
          onClick={() => setShowAdjModal(true)}
        >
          ± Điều chỉnh
        </button>
      </div>

      {/* ADJUST MODAL */}
      {showAdjModal && (
        <Modal title="Điều chỉnh kho" onClose={() => setShowAdjModal(false)}>
          <div className="grid grid-cols-2 gap-4">

            <Select
              label="Kho"
              value={adjForm.warehouseId}
              onChange={e => handleAdjChange("warehouseId", e.target.value)}
              options={[
                { value: "", label: "Chọn kho" },
                ...(warehouses?.data || []).map(w => ({
                  value: w.id,
                  label: w.name
                }))
              ]}
            />

            <Select
              label="Vị trí"
              value={adjForm.locationId}
              onChange={e => handleAdjChange("locationId", e.target.value)}
              options={[
                { value: "", label: "Chọn vị trí" },
                ...locations.map(l => ({
                  value: l.id,
                  label: l.locationCode
                }))
              ]}
            />

            <Select
              label="Sản phẩm"
              value={adjForm.productId}
              onChange={e => handleAdjChange("productId", e.target.value)}
              options={[
                { value: "", label: "Chọn SP" },
                ...products.map(p => ({
                  value: p.id,
                  label: `${p.sku} - ${p.productName}`
                }))
              ]}
              className="col-span-2"
            />

            <Select
              label="Loại"
              value={adjForm.adjustmentType}
              onChange={e => handleAdjChange("adjustmentType", e.target.value)}
              options={[
                { value: "Increment", label: "Nhập" },
                { value: "Decrement", label: "Xuất" }
              ]}
            />

            <Input
              label="Số lượng"
              type="number"
              value={adjForm.quantity}
              onChange={e => handleAdjChange("quantity", e.target.value)}
            />

            <Input
              label="Lý do"
              value={adjForm.reason}
              onChange={e => handleAdjChange("reason", e.target.value)}
              className="col-span-2"
            />
          </div>

          <div className="flex justify-end mt-4">
            <Btn onClick={handleAdjust} disabled={adjSaving}>
              {adjSaving ? "Đang xử lý..." : "Xác nhận"}
            </Btn>
          </div>
        </Modal>
      )}

      {/* EDIT MODAL */}
      {editingRow && (
        <Modal
          title={`Cập nhật - ${editingRow.productSKU}`}
          onClose={() => setEditingRow(null)}
        >
          <div className="space-y-3">
            <p>Kho: {editingRow.warehouseName}</p>
            <p>Vị trí: {editingRow.locationCode}</p>
            <p>Tồn hiện tại: {fmt(editingRow.qtyOnHand)}</p>

            <Input
              label="Số lượng (+/-)"
              type="number"
              value={editForm.quantity}
              onChange={e =>
                setEditForm({ ...editForm, quantity: e.target.value })
              }
            />

            <Input
              label="Lý do"
              value={editForm.reason}
              onChange={e =>
                setEditForm({ ...editForm, reason: e.target.value })
              }
            />
          </div>

          <div className="flex justify-end mt-4">
            <Btn onClick={handleEditSubmit}>
              Xác nhận
            </Btn>
          </div>
        </Modal>
      )}

      {/* TABLE */}
      <DataTable
        columns={columns}
        data={stockData}
        loading={isLoading}
        pagination={pagination}
        onPageChange={(p) =>
          setParams(prev => ({ ...prev, page: p }))
        }
      />
    </div>
  );
}