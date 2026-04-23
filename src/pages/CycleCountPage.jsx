import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Badge, Btn, Input, Modal, PageHeader, Select, Table, fmt } from "../components/ui";

import inventoryApi from "../api/inventoryApi";
import masterDataApi from "../api/masterDataApi";


export function CycleCountPage() {
  const [sessions, setSessions] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [locations, setLocations] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [warehouseId, setWarehouseId] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lines, setLines] = useState([]);
  const [countForm, setCountForm] = useState([]);

  const loadSessions = async () => {
    try {
      const sessionRes = await inventoryApi.getCycleCounts({ page: 1, pageSize: 100 });
      setSessions(sessionRes?.data?.items || []);
    } catch (error) {
      toast.error(error.message || "Không tải được dữ liệu kiểm kê");
    }
  };

  const loadDetail = async (session) => {
    setSelectedSession(session);
    setDetailLoading(true);
    try {
      const res = await inventoryApi.getCycleCountById(session.id);
      const detail = res?.data || session;
      const sessionLines = detail.lines || [];
      setSelectedSession(detail);
      setLines(sessionLines);
      setCountForm(
        sessionLines.map((l) => ({
          id: l.id,
          productName: l.productName,
          locationCode: l.locationCode,
          systemQty: l.systemQty,
          countedQty: l.countedQty ?? l.systemQty,
        }))
      );
    } catch (error) {
      toast.error(error.message || "Không tải được chi tiết kiểm kê");
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    const loadInitial = async () => {
      await loadSessions();
      try {
        const warehouseRes = await masterDataApi.getWarehouses();
        setWarehouses(warehouseRes?.data || []);
      } catch { }
    };
    loadInitial();
  }, []);

  // Load locations when warehouse changes
  useEffect(() => {
    if (!warehouseId) { setLocations([]); return; }
    masterDataApi.getLocations({ warehouseId })
      .then((res) => setLocations(res?.data || []))
      .catch(() => setLocations([]));
  }, [warehouseId]);

  const toggleLocation = (id) =>
    setSelectedLocations((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const handleCreateSession = async () => {
    if (!warehouseId) { toast.error("Vui lòng chọn kho"); return; }
    setSaving(true);
    try {
      await inventoryApi.createCycleCount({ warehouseId: Number(warehouseId), locationIds: selectedLocations });
      toast.success("Tạo phiên kiểm kê thành công");
      setShowModal(false);
      setWarehouseId("");
      setSelectedLocations([]);
      await loadSessions();
    } catch (error) {
      toast.error(error.message || "Tạo phiên kiểm kê thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateCounts = async () => {
    setSaving(true);
    try {
      await inventoryApi.updateCycleCountLines(
        selectedSession.id,
        countForm.map((f) => ({ lineId: f.id, countedQty: Number(f.countedQty) }))
      );
      toast.success("Đã lưu kết quả kiểm đếm");
      await loadDetail(selectedSession);
    } catch (error) {
      toast.error(error.message || "Lưu kết quả thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleApproveCount = async () => {
    if (!window.confirm("Duyệt kết quả kiểm kê sẽ điều chỉnh tồn kho hệ thống. Tiếp tục?")) return;
    setSaving(true);
    try {
      await inventoryApi.approveCycleCount(selectedSession.id);
      toast.success("Đã duyệt và điều chỉnh tồn kho");
      setSelectedSession(null);
      await loadSessions();
    } catch (error) {
      toast.error(error.message || "Duyệt thất bại");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Kiểm kê kho"
        subtitle="Quản lý và thực hiện kiểm kê định kỳ"
        action={<Btn onClick={() => setShowModal(true)}>+ Tạo phiên kiểm kê</Btn>}
      />
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <Table
          onRowClick={loadDetail}
          columns={[
            { key: "warehouseName", label: "Kho" },
            {
              key: "countDate",
              label: "Ngày kiểm",
              render: (v) => new Date(v).toLocaleDateString("vi-VN"),
            },
            {
              key: "status",
              label: "Trạng thái",
              render: (v) => (
                <Badge color={v === "Completed" ? "green" : "blue"}>{v}</Badge>
              ),
            },
            { key: "lineCount", label: "Số mặt hàng", render: (v) => fmt(v) },
            {
              key: "createdAt",
              label: "Ngày tạo",
              render: (v) => new Date(v).toLocaleDateString("vi-VN"),
            },
          ]}
          data={sessions}
        />
      </div>

      {/* Create Modal */}
      {showModal && (
        <Modal title="Tạo phiên kiểm kê mới" onClose={() => setShowModal(false)}>
          <Select
            label="Kho kiểm kê *"
            value={warehouseId}
            onChange={(e) => setWarehouseId(e.target.value)}
            options={[
              { value: "", label: "— Chọn kho —" },
              ...warehouses.map((item) => ({ value: String(item.id), label: item.name })),
            ]}
          />
          <div className="mt-4 border border-slate-200 rounded-xl p-3 max-h-64 overflow-y-auto bg-slate-50/50">
            <p className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-3">
              Chọn vị trí cần kiểm kê
            </p>
            <div className="space-y-2">
              {locations.length === 0 && (
                <p className="text-xs text-slate-500 italic">
                  Vui lòng chọn kho để xem danh sách vị trí
                </p>
              )}
              {locations.map((item) => (
                <label
                  key={item.id}
                  className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer p-1 hover:bg-white rounded transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedLocations.includes(item.id)}
                    onChange={() => toggleLocation(item.id)}
                    className="rounded"
                  />
                  {item.locationCode}
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Hủy</Btn>
            <Btn onClick={handleCreateSession} disabled={saving}>
              {saving ? "Đang tạo..." : "Tạo phiên"}
            </Btn>
          </div>
        </Modal>
      )}

      {/* Detail Modal */}
      {selectedSession && (
        <Modal
          title={`Phiên kiểm kê: ${selectedSession.warehouseName} - ${new Date(selectedSession.countDate).toLocaleDateString("vi-VN")}`}
          onClose={() => setSelectedSession(null)}
          size="lg"
        >
          {detailLoading ? (
            <div className="py-10 text-center">Đang tải chi tiết...</div>
          ) : (
            <>
              <div className="mb-4 bg-blue-50 border border-blue-100 p-4 rounded-xl">
                <p className="text-xs text-blue-600 font-bold uppercase mb-1">Hướng dẫn</p>
                <p className="text-sm text-blue-800">
                  Nhập số lượng thực tế kiểm đếm được vào cột <b>SL Thực tế</b>. Hệ thống sẽ tự
                  động tính toán chênh lệch khi duyệt.
                </p>
              </div>

              <Table
                columns={[
                  { key: "productName", label: "Sản phẩm" },
                  { key: "locationCode", label: "Vị trí" },
                  { key: "systemQty", label: "SL Hệ thống", render: (v) => fmt(v) },
                  {
                    key: "id",
                    label: "SL Thực tế",
                    render: (_, row) => {
                      const idx = countForm.findIndex((f) => f.id === row.id);
                      if (selectedSession.status === "Completed") return fmt(row.countedQty);
                      return (
                        <div className="w-24">
                          <input
                            type="number"
                            className="w-full px-2 py-1 text-sm border border-slate-200 rounded"
                            value={idx !== -1 ? countForm[idx].countedQty : ""}
                            onChange={(e) => {
                              const newForm = [...countForm];
                              newForm[idx].countedQty = e.target.value;
                              setCountForm(newForm);
                            }}
                          />
                        </div>
                      );
                    },
                  },
                  {
                    key: "difference",
                    label: "Chênh lệch",
                    render: (_, row) => {
                      const idx = countForm.findIndex((f) => f.id === row.id);
                      const counted = idx !== -1 ? Number(countForm[idx].countedQty) : row.countedQty;
                      const diff = counted - row.systemQty;
                      if (isNaN(diff)) return "—";
                      return (
                        <span
                          className={
                            diff === 0
                              ? "text-slate-400"
                              : diff > 0
                                ? "text-emerald-600 font-bold"
                                : "text-red-600 font-bold"
                          }
                        >
                          {diff > 0 ? "+" : ""}
                          {fmt(diff)}
                        </span>
                      );
                    },
                  },
                ]}
                data={lines}
              />

              <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
                <Btn variant="secondary" onClick={() => setSelectedSession(null)}>Đóng</Btn>
                {selectedSession.status !== "Completed" && (
                  <>
                    <Btn variant="secondary" onClick={handleUpdateCounts} disabled={saving}>
                      Lưu kết quả
                    </Btn>
                    <Btn onClick={handleApproveCount} disabled={saving}>
                      Hoàn tất & Cập nhật tồn
                    </Btn>
                  </>
                )}
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}