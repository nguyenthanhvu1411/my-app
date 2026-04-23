import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Badge, Btn, Input, Modal, PageHeader, Select, Table, fmtDate } from "../components/ui";
import inboundApi from "../api/inboundApi";
import { useWarehouses } from "../features/master-data/api/useWarehouses";
import { usePurchaseOrders } from "../features/orders/api/useOrders";
import { useProducts } from "../features/master-data/api/useProducts";
import masterDataApi from "../api/masterDataApi";

const DEFAULT_FORM = {
  warehouseId: "",
  supplierId: "",
  expectedDate: "",
  note: "",
  productId: "",
  expectedQty: "",
  unitCost: "",
};

const STATUS_COLOR = {
  Draft: "gray",
  Receiving: "blue",
  QcPending: "amber",
  QcPassed: "teal",
  QcFailed: "red",
  PutAway: "purple",
  PendingApproval: "amber",
  Completed: "green",
  Cancelled: "red",
};

export default function InboundPage() {
  const [tab, setTab] = useState("gr");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCreateFromPoModal, setShowCreateFromPoModal] = useState(false);
  const [receipts, setReceipts] = useState([]);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [selectedLines, setSelectedLines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [poId, setPoId] = useState("");
  const [form, setForm] = useState(DEFAULT_FORM);

  const role = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("wms_user") || "null")?.role || "";
    } catch {
      return "";
    }
  }, []);

  const canApprove = role === "Admin" || role === "WarehouseManager";

  const { data: warehouseRes } = useWarehouses();
  const { data: poRes } = usePurchaseOrders({ page: 1, pageSize: 100 });
  const { data: productRes } = useProducts({ page: 1, pageSize: 100 });
  const { data: supplierRes } = useQuery({
    queryKey: ["master-data", "suppliers"],
    queryFn: () => masterDataApi.getSuppliers({ page: 1, pageSize: 100 }),
  });

  const warehouses = warehouseRes?.data || [];
  const purchaseOrders = poRes?.data?.items || [];
  const products = productRes?.data?.items || [];
  const suppliers = supplierRes?.data?.items || [];

  const loadReceipts = async () => {
    setLoading(true);
    try {
      const response = await inboundApi.getAll({ page: 1, pageSize: 100 });
      setReceipts(response?.data?.items || []);
    } catch (error) {
      toast.error(error.message || "Không tải được phiếu nhập kho");
    } finally {
      setLoading(false);
    }
  };

  const loadReceiptDetail = async (receipt) => {
  setSelectedReceipt(receipt); // dùng ngay data từ list row
  setSelectedLines([]);
  setDetailLoading(true);
  try {
    // Chỉ gọi getLines — endpoint này không qua mapper lỗi
    const linesRes = await inboundApi.getLines(receipt.id);
    setSelectedLines(linesRes?.data || []);

    // getById gọi fire-and-forget, không block, lỗi thì bỏ qua
    inboundApi.getById(receipt.id)
      .then(res => { if (res?.data) setSelectedReceipt(res.data); })
      .catch(() => { /* fallback về receipt từ list — đủ hiển thị */ });
  } catch (error) {
    toast.error(error.message || "Không tải được chi tiết GR");
  } finally {
    setDetailLoading(false);
  }
};

  useEffect(() => {
    loadReceipts();
  }, []);

  const handleFormChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreate = async () => {
    if (!form.warehouseId || !form.supplierId || !form.expectedDate || !form.productId || !form.expectedQty) {
      toast.error("Vui lòng nhập đủ kho, nhà cung cấp, ngày dự kiến và ít nhất 1 dòng sản phẩm");
      return;
    }

    setSaving(true);
    try {
      await inboundApi.create({
        warehouseId: Number(form.warehouseId),
        supplierId: Number(form.supplierId),
        expectedDate: form.expectedDate,
        note: form.note || null,
        lines: [
          {
            productId: Number(form.productId),
            expectedQty: Number(form.expectedQty),
            unitCost: Number(form.unitCost || 0),
          },
        ],
      });
      toast.success("Tạo phiếu nhập kho thành công");
      setShowCreateModal(false);
      setForm(DEFAULT_FORM);
      await loadReceipts();
    } catch (error) {
      toast.error(error.message || "Tạo phiếu nhập kho thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateFromPo = async () => {
    if (!poId) {
      toast.error("Vui lòng chọn Purchase Order");
      return;
    }

    setSaving(true);
    try {
      await inboundApi.createFromPo(Number(poId));
      toast.success("Tạo phiếu nhập từ PO thành công");
      setShowCreateFromPoModal(false);
      setPoId("");
      await loadReceipts();
    } catch (error) {
      toast.error(error.message || "Tạo phiếu nhập từ PO thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleAction = async (action, id) => {
    try {
      if (action === "start") await inboundApi.startReceiving(id);
      if (action === "submitQc") await inboundApi.submitQc(id);
      if (action === "approve") await inboundApi.approve(id);
      toast.success("Cập nhật trạng thái thành công");
      await loadReceipts();
      if (selectedReceipt?.id === id) {
        await loadReceiptDetail({ id });
      }
    } catch (error) {
      toast.error(error.message || "Thao tác thất bại");
    }
  };

  const handleCancel = async (id) => {
    const reason = window.prompt("Lý do hủy?");
    if (reason === null) return;
    try {
      await inboundApi.cancel(id, reason);
      toast.success("Đã hủy phiếu nhập");
      await loadReceipts();
    } catch (error) {
      toast.error(error.message || "Hủy thất bại");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xác nhận xóa phiếu nhập này?")) return;
    try {
      await inboundApi.remove(id);
      toast.success("Đã xóa phiếu nhập");
      await loadReceipts();
    } catch (error) {
      toast.error(error.message || "Xóa thất bại");
    }
  };

  return (
    <div>
      <PageHeader
        title="Quản lý nhập kho"
        subtitle="Goods Receipt: PO → Receiving → QC → Putaway → Approve"
        action={
          <div className="flex gap-2">
            <Btn variant="secondary" onClick={() => setShowCreateFromPoModal(true)}>Tạo GR từ PO</Btn>
            <Btn onClick={() => setShowCreateModal(true)}>+ Tạo GR tự do</Btn>
          </div>
        }
      />

      <div className="flex gap-1 mb-5">
        {[{ k: "gr", l: `Phiếu nhập kho (${receipts.length})` }, { k: "flow", l: "Quy trình nhập" }].map((item) => (
          <button
            key={item.k}
            onClick={() => setTab(item.k)}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${tab === item.k ? "bg-slate-800 text-white" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`}
          >
            {item.l}
          </button>
        ))}
      </div>

      {tab === "gr" && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <Table
            onRowClick={loadReceiptDetail}
            emptyMsg={loading ? "Đang tải dữ liệu..." : "Không có phiếu nhập kho"}
            columns={[
            { key: "receiptNumber", label: "Số phiếu nhập (GR)" },
            { key: "warehouseName", label: "Kho nhận" },
            { key: "poNumber", label: "Số đơn mua (PO)", render: (v) => v || "—" },
            { key: "supplierName", label: "Nhà cung cấp" },
            { key: "status", label: "Trạng thái", render: (v) => <Badge color={STATUS_COLOR[v] || "gray"}>{v}</Badge> },
            { key: "expectedDate", label: "Ngày dự kiến", render: (v) => fmtDate(v) },
            { key: "receivedDate", label: "Ngày nhận thực tế", render: (v) => (v ? fmtDate(v) : "—") },
              {
                key: "id",
                label: "Hành động",
                render: (_, row) => (
                  <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                    {row.status === "Draft" && (
                      <>
                        <Btn size="xs" variant="success" onClick={() => handleAction("start", row.id)}>Bắt đầu</Btn>
                        <Btn size="xs" variant="danger" onClick={() => handleDelete(row.id)}>Xóa</Btn>
                      </>
                    )}
                    {row.status === "Receiving" && <Btn size="xs" variant="secondary" onClick={() => handleAction("submitQc", row.id)}>Gửi QC</Btn>}
                    {row.status === "PendingApproval" && canApprove && <Btn size="xs" onClick={() => handleAction("approve", row.id)}>Duyệt</Btn>}
                    {!["Completed", "Cancelled"].includes(row.status) && (
                      <Btn size="xs" variant="danger" onClick={() => handleCancel(row.id)}>Hủy</Btn>
                    )}
                  </div>
                ),
              },
            ]}
            data={receipts}
          />
        </div>
      )}

      {tab === "flow" && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h3 className="text-sm font-semibold text-slate-700 mb-5">Luồng trạng thái Goods Receipt</h3>
          <div className="flex items-center gap-2 flex-wrap">
            {[
              "Draft",
              "Receiving",
              "QcPending",
              "QcPassed",
              "PutAway",
              "PendingApproval",
              "Completed",
            ].map((status, index, arr) => (
              <div key={status} className="flex items-center gap-2">
                <div className={`rounded-lg px-3 py-2 text-center bg-slate-100 text-slate-700`}>
                  <p className="text-xs font-semibold">{status}</p>
                </div>
                {index < arr.length - 1 && <span className="text-slate-400 text-lg">→</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedReceipt && (
        <Modal title={`Chi tiết GR: ${selectedReceipt.receiptNumber || selectedReceipt.id}`} onClose={() => setSelectedReceipt(null)} size="lg">
          {detailLoading ? (
            <div className="py-10 text-center text-slate-500">Đang tải chi tiết phiếu nhập...</div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-4 mb-5">
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Kho nhận</p>
                  <p className="font-semibold text-slate-700">{selectedReceipt.warehouseName}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Số PO liên kết</p>
                  <p className="font-semibold text-slate-700">{selectedReceipt.poNumber || "Không có PO"}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Trạng thái</p>
                  <Badge color={STATUS_COLOR[selectedReceipt.status] || "gray"}>{selectedReceipt.status}</Badge>
                </div>
              </div>

              <Table
                emptyMsg="Không có dòng chi tiết"
                columns={[
                  { key: "productSKU", label: "SKU" },
                  { key: "productName", label: "Sản phẩm" },
                  { key: "expectedQty", label: "SL dự kiến" },
                  { key: "receivedQty", label: "SL nhận" },
                  { key: "lotNumber", label: "Số lô", render: (v) => v || "—" },
                  { key: "unitCost", label: "Đơn giá" },
                  { key: "putAwayLocationCode", label: "Vị trí putaway", render: (v) => v || "—" },
                ]}
                data={selectedLines}
              />

              <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-100">
                <Btn variant="secondary" onClick={() => setSelectedReceipt(null)}>Đóng</Btn>
                {selectedReceipt.status === "PendingApproval" && canApprove && <Btn onClick={() => handleAction("approve", selectedReceipt.id)}>Duyệt GR</Btn>}
              </div>
            </>
          )}
        </Modal>
      )}

      {showCreateModal && (
        <Modal title="Tạo phiếu nhập kho tự do" onClose={() => setShowCreateModal(false)}>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Kho *"
              value={form.warehouseId}
              onChange={(e) => handleFormChange("warehouseId", e.target.value)}
              options={[{ value: "", label: "— Chọn kho —" }, ...warehouses.map((item) => ({ value: String(item.id), label: item.name }))]}
            />
            <Select
              label="Nhà cung cấp *"
              value={form.supplierId}
              onChange={(e) => handleFormChange("supplierId", e.target.value)}
              options={[{ value: "", label: "— Chọn NCC —" }, ...suppliers.map((item) => ({ value: String(item.id), label: `${item.code} - ${item.name}` }))]}
            />
            <Input label="Ngày dự kiến *" type="date" value={form.expectedDate} onChange={(e) => handleFormChange("expectedDate", e.target.value)} />
            <Input label="Ghi chú" value={form.note} onChange={(e) => handleFormChange("note", e.target.value)} />
            <Select
              label="Sản phẩm *"
              value={form.productId}
              onChange={(e) => handleFormChange("productId", e.target.value)}
              options={[{ value: "", label: "— Chọn sản phẩm —" }, ...products.map((item) => ({ value: String(item.id), label: `${item.sku} - ${item.productName}` }))]}
              className="col-span-2"
            />
            <Input label="Số lượng dự kiến *" type="number" value={form.expectedQty} onChange={(e) => handleFormChange("expectedQty", e.target.value)} />
            <Input label="Đơn giá" type="number" value={form.unitCost} onChange={(e) => handleFormChange("unitCost", e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
            <Btn variant="secondary" onClick={() => setShowCreateModal(false)}>Hủy</Btn>
            <Btn onClick={handleCreate} disabled={saving}>{saving ? "Đang tạo..." : "Tạo phiếu nhập"}</Btn>
          </div>
        </Modal>
      )}

      {showCreateFromPoModal && (
        <Modal title="Tạo phiếu nhập từ Purchase Order" onClose={() => setShowCreateFromPoModal(false)}>
          <Select
            label="Purchase Order *"
            value={poId}
            onChange={(e) => setPoId(e.target.value)}
            options={[{ value: "", label: "— Chọn PO —" }, ...purchaseOrders.map((item) => ({ value: String(item.id), label: `${item.poNumber} - ${item.supplierName}` }))]}
          />
          <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
            <Btn variant="secondary" onClick={() => setShowCreateFromPoModal(false)}>Hủy</Btn>
            <Btn onClick={handleCreateFromPo} disabled={saving}>{saving ? "Đang tạo..." : "Tạo từ PO"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
