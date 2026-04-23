import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Badge, Btn, Input, Modal, PageHeader, Select, Table, fmt } from "../components/ui";
import outboundApi from "../api/outboundApi";
import orderApi from "../api/orderApi";






const PICKING_STATUS_COLOR = {
  Created: "gray",
  Assigned: "blue",
  Picking: "amber",
  Picked: "teal",
  Partial: "amber",
  Packing: "purple",
  ReadyToShip: "blue",
  Shipped: "green",
  Delivered: "green",
  Cancelled: "red",
  Pending: "gray",
};
export function OutboundPage() {
  // ── State ────────────────────────────────────────────────
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [pickings, setPickings] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [selectedPicking, setSelectedPicking] = useState(null);
  const [selectedLines, setSelectedLines] = useState([]);
  const [showPickModal, setShowPickModal] = useState(false);
  const [pickForm, setPickForm] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [soId, setSoId] = useState("");

  // ── Data loaders ─────────────────────────────────────────
  const loadLookups = async () => {
    try {
      const soRes = await orderApi.getAllSalesOrders({ page: 1, pageSize: 100 });
      setSalesOrders(soRes?.data?.items || []);
    } catch {
      // non-critical
    }
  };

  const loadPickings = async () => {
    setLoading(true);
    try {
      const res = await outboundApi.getAll({ page: 1, pageSize: 100 });
      setPickings(res?.data?.items || []);
    } catch (error) {
      toast.error(error.message || "Không tải được danh sách picking");
    } finally {
      setLoading(false);
    }
  };

  const loadDetail = async (item) => {
    setSelectedPicking(item);
    setSelectedLines([]);
    setDetailLoading(true);
    try {
      const [detailRes, linesRes] = await Promise.all([
        outboundApi.getById(item.id),
        outboundApi.getLines(item.id),
      ]);
      const detail = detailRes?.data || item;
      const lines = linesRes?.data || [];
      setSelectedPicking(detail);
      setSelectedLines(lines);

      setPickForm(
        lines.map((line) => ({
          id: line.id,
          productId: line.productId,
          productName: line.productName,
          locationCode: line.locationCode,
          pickQty: line.pickQty,
          actualQty: line.actualQty || line.pickQty,
        }))
      );
    } catch (error) {
      toast.error(error.message || "Không tải được chi tiết picking");
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    loadLookups();
    loadPickings();
  }, []);

  // ── Handlers ──────────────────────────────────────────────
  const handleCreate = async () => {
    if (!soId) {
      toast.error("Vui lòng chọn Sales Order");
      return;
    }
    setSaving(true);
    try {
      await outboundApi.createFromSo(Number(soId));
      toast.success("Tạo lệnh picking thành công");
      setShowCreateModal(false);
      setSoId("");
      await loadPickings();
    } catch (error) {
      toast.error(error.message || "Tạo lệnh picking thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleAction = async (action, id) => {
    setSaving(true);
    try {
      if (action === "start") await outboundApi.start(id);
      if (action === "ship") await outboundApi.ship(id);
      if (action === "deliver") await outboundApi.deliver(id);
      toast.success("Cập nhật trạng thái thành công");
      await loadPickings();
      if (selectedPicking?.id === id) {
        await loadDetail({ id });
      }
    } catch (error) {
      toast.error(error.message || "Thao tác thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmPick = async () => {
    setSaving(true);
    try {
      await outboundApi.confirmPick(selectedPicking.id, {
        items: pickForm.map((f) => ({
          pickingLineId: f.id,
          actualQty: Number(f.actualQty),
        })),
      });
      toast.success("Đã xác nhận kết quả pick hàng");
      setShowPickModal(false);
      await loadPickings();
      await loadDetail(selectedPicking);
    } catch (error) {
      toast.error(error.message || "Xác nhận thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (id) => {
    const reason = window.prompt("Lý do hủy?");
    if (reason === null) return;
    try {
      await outboundApi.cancel(id, reason);
      toast.success("Đã hủy lệnh picking");
      await loadPickings();
    } catch (error) {
      toast.error(error.message || "Hủy thất bại");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xác nhận xóa lệnh picking này?")) return;
    try {
      await outboundApi.remove(id);
      toast.success("Đã xóa lệnh picking");
      await loadPickings();
    } catch (error) {
      toast.error(error.message || "Xóa thất bại");
    }
  };

  // ── Render ────────────────────────────────────────────────
  return (
    <div>
      <PageHeader
        title="Quản lý xuất kho"
        subtitle="Đơn Picking: SO → Picking → Pick → Pack → Ship"
        action={<Btn onClick={() => setShowCreateModal(true)}>+ Tạo lệnh Picking</Btn>}
      />

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <Table
          onRowClick={loadDetail}
          emptyMsg={loading ? "Đang tải dữ liệu..." : "Không có lệnh picking"}
          columns={[
            { key: "pickingNumber", label: "Số Picking" },
            { key: "soNumber", label: "Đơn bán hàng (SO)" },
            { key: "warehouseName", label: "Kho hàng" },
            {
              key: "status",
              label: "Trạng thái",
              render: (v) => <Badge color={PICKING_STATUS_COLOR[v] || "gray"}>{v}</Badge>,
            },
            { key: "assignedUserName", label: "Nhân viên phụ trách", render: (v) => v || "—" },
            { key: "lineCount", label: "Số mặt hàng" },
            {
              key: "id",
              label: "Hành động",
              render: (_, row) => (
                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  {row.status === "Assigned" && (
                    <>
                      <Btn size="xs" variant="secondary" onClick={() => handleAction("start", row.id)}>
                        Bắt đầu
                      </Btn>
                      <Btn size="xs" variant="danger" onClick={() => handleDelete(row.id)}>
                        Xóa
                      </Btn>
                    </>
                  )}
                  {row.status === "Picking" && (
                    <Btn
                      size="xs"
                      variant="primary"
                      onClick={() => loadDetail(row).then(() => setShowPickModal(true))}
                    >
                      Ghi nhận Pick
                    </Btn>
                  )}
                  {row.status === "ReadyToShip" && (
                    <Btn size="xs" onClick={() => handleAction("ship", row.id)}>
                      Xuất kho
                    </Btn>
                  )}
                  {row.status === "Shipped" && (
                    <Btn size="xs" variant="success" onClick={() => handleAction("deliver", row.id)}>
                      Giao xong
                    </Btn>
                  )}
                  {!["Shipped", "Delivered", "Cancelled"].includes(row.status) && (
                    <Btn size="xs" variant="danger" onClick={() => handleCancel(row.id)}>
                      Hủy
                    </Btn>
                  )}
                </div>
              ),
            },
          ]}
          data={pickings}
        />
      </div>

      {/* Detail Modal */}
      {selectedPicking && (
        <Modal
          title={`Chi tiết Picking: ${selectedPicking.pickingNumber || selectedPicking.id}`}
          onClose={() => setSelectedPicking(null)}
          size="lg"
        >
          {detailLoading ? (
            <div className="py-10 text-center text-slate-500">Đang tải chi tiết picking...</div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-4 mb-5">
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Sales Order</p>
                  <p className="font-semibold text-slate-700">{selectedPicking.soNumber}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Kho</p>
                  <p className="font-semibold text-slate-700">{selectedPicking.warehouseName}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Trạng thái</p>
                  <Badge color={PICKING_STATUS_COLOR[selectedPicking.status] || "gray"}>
                    {selectedPicking.status}
                  </Badge>
                </div>
              </div>

              <Table
                emptyMsg="Không có dòng picking"
                columns={[
                  { key: "productSKU", label: "SKU" },
                  { key: "productName", label: "Sản phẩm" },
                  { key: "locationCode", label: "Vị trí" },
                  { key: "lotNumber", label: "Số lô", render: (v) => v || "—" },
                  { key: "pickQty", label: "SL yêu cầu" },
                  {
                    key: "actualQty",
                    label: "SL đã pick",
                    render: (v) => (
                      <span className={v > 0 ? "font-bold text-blue-600" : ""}>{v || 0}</span>
                    ),
                  },
                ]}
                data={selectedLines}
              />

              <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-100">
                <Btn variant="secondary" onClick={() => setSelectedPicking(null)}>
                  Đóng
                </Btn>
                {selectedPicking.status === "Assigned" && (
                  <Btn variant="secondary" onClick={() => handleAction("start", selectedPicking.id)}>
                    Bắt đầu pick
                  </Btn>
                )}
                {selectedPicking.status === "Picking" && (
                  <Btn onClick={() => setShowPickModal(true)}>Ghi nhận kết quả Pick</Btn>
                )}
                {selectedPicking.status === "ReadyToShip" && (
                  <Btn onClick={() => handleAction("ship", selectedPicking.id)}>Xuất kho</Btn>
                )}
                {selectedPicking.status === "Shipped" && (
                  <Btn variant="success" onClick={() => handleAction("deliver", selectedPicking.id)}>
                    Xác nhận giao
                  </Btn>
                )}
              </div>
            </>
          )}
        </Modal>
      )}

      {/* Pick Confirm Modal */}
      {showPickModal && (
        <Modal
          title="Xác nhận số lượng Pick hàng thực tế"
          onClose={() => setShowPickModal(false)}
          size="lg"
        >
          <div className="space-y-4">
            {pickForm.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-800">{item.productName}</p>
                  <p className="text-xs text-slate-500">
                    Vị trí: {item.locationCode} | Yêu cầu:{" "}
                    <span className="font-bold">{fmt(item.pickQty)}</span>
                  </p>
                </div>
                <div className="w-32">
                  <Input
                    type="number"
                    value={item.actualQty}
                    onChange={(e) => {
                      const newForm = [...pickForm];
                      newForm[idx].actualQty = e.target.value;
                      setPickForm(newForm);
                    }}
                    placeholder="SL thực tế"
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
            <Btn variant="secondary" onClick={() => setShowPickModal(false)}>
              Hủy
            </Btn>
            <Btn onClick={handleConfirmPick} disabled={saving}>
              {saving ? "Đang lưu..." : "Xác nhận kết quả"}
            </Btn>
          </div>
        </Modal>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <Modal
          title="Tạo lệnh Picking từ Sales Order"
          onClose={() => setShowCreateModal(false)}
        >
          <Select
            label="Sales Order *"
            value={soId}
            onChange={(e) => setSoId(e.target.value)}
            options={[
              { value: "", label: "— Chọn Sales Order —" },
              ...salesOrders.map((item) => ({
                value: String(item.id),
                label: `${item.soNumber} - ${item.customerName}`,
              })),
            ]}
          />
          <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
            <Btn variant="secondary" onClick={() => setShowCreateModal(false)}>
              Hủy
            </Btn>
            <Btn onClick={handleCreate} disabled={saving}>
              {saving ? "Đang tạo..." : "Tạo picking"}
            </Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
