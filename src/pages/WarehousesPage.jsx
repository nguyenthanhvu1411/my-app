import { useState } from "react";
import { Badge, Btn, Input, Select, Modal, PageHeader, fmt } from "../components/ui";
import { useWarehouses, useWarehouseActions } from "../features/master-data/api/useWarehouses";
import { StatusBadge } from "../components/StatusBadge";
import { DataTable } from "../components/DataTable";
import { WH_TYPE } from "../constants";
import toast from "react-hot-toast";

const DEFAULT_FORM = { code: "", name: "", type: 1, address: "", isActive: true };

const WH_TYPE_OPTIONS = [
  { value: 1, label: "Tiêu chuẩn (Standard)" },
  { value: 2, label: "Kho lạnh (Cold Storage)" },
  { value: 3, label: "Kho ngoại quan (Bonded)" },
  { value: 4, label: "Kho ảo (Virtual)" },
];

export default function WarehousesPage() {
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);

  const { data: warehouseRes, isLoading } = useWarehouses();
  const { createWarehouse, updateWarehouse, deleteWarehouse, isProcessing } = useWarehouseActions();
  const warehouses = warehouseRes?.data || [];

  const handleRowClick = (row) => setSelected(row);

  const handleOpenAdd = () => {
    setForm(DEFAULT_FORM);
    setShowModal(true);
  };

  const handleOpenEdit = (e, item) => {
    e.stopPropagation();
    setForm({
      code: item.code,
      name: item.name,
      type: typeof item.type === "number" ? item.type : (Object.keys(WH_TYPE).find(key => WH_TYPE[key] === item.type) || 1),
      address: item.address || "",
      isActive: item.isActive,
    });
    setSelected(item);
    setShowEditModal(true);
  };

  const handleCreate = async () => {
    if (!form.code || !form.name) {
      toast.error("Vui lòng nhập mã và tên kho");
      return;
    }
    try {
      await createWarehouse({
        ...form,
        type: Number(form.type)
      });
      setShowModal(false);
    } catch (err) {
      toast.error(err.message || "Tạo kho thất bại");
    }
  };

  const handleUpdate = async () => {
    try {
      await updateWarehouse({ 
        id: selected.id, 
        payload: {
          ...form,
          type: Number(form.type)
        } 
      });
      setShowEditModal(false);
      setSelected(null);
    } catch (err) {
      toast.error(err.message || "Cập nhật thất bại");
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Bạn có chắc chắn muốn xóa kho này?")) return;
    try {
      await deleteWarehouse(id);
    } catch (err) {
      toast.error(err.message || "Xóa thất bại");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Hệ thống kho"
        subtitle={`Quản lý ${warehouses.length} kho lưu trữ`}
        action={<Btn onClick={handleOpenAdd}>+ Thêm kho mới</Btn>}
      />

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <DataTable
          data={warehouses}
          loading={isLoading}
          onRowClick={handleRowClick}
          columns={[
            { key: "code", label: "Mã kho", className: "font-mono font-bold text-blue-600" },
            { key: "name", label: "Tên kho" },
            { 
              key: "type", 
              label: "Loại kho", 
              render: (v) => <Badge color="slate">{WH_TYPE[v] || v}</Badge> 
            },
            { key: "address", label: "Địa chỉ" },
            { 
              key: "isActive", 
              label: "Trạng thái", 
              render: (v) => <StatusBadge status={v ? "active" : "inactive"} /> 
            },
            {
              key: "id",
              label: "Thao tác",
              render: (_, row) => (
                <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                    <Btn size="xs" variant="secondary" onClick={(e) => handleOpenEdit(e, row)}>Sửa</Btn>
                    <Btn size="xs" variant="danger" onClick={(e) => handleDelete(e, row.id)}>Xóa</Btn>
                </div>
              )
            }
          ]}
        />
      </div>

      {showModal && (
        <Modal title="Tạo kho mới" onClose={() => setShowModal(false)}>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Mã kho" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
            <Input label="Tên kho" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Select 
              label="Loại kho" 
              value={form.type} 
              onChange={(e) => setForm({ ...form, type: Number(e.target.value) })}
              options={WH_TYPE_OPTIONS}
            />
            <Input label="Địa chỉ" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="col-span-2" />
          </div>
          <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Hủy</Btn>
            <Btn onClick={handleCreate} disabled={isProcessing}>Lưu kho</Btn>
          </div>
        </Modal>
      )}

      {showEditModal && (
        <Modal title={`Cập nhật kho: ${selected?.name}`} onClose={() => setShowEditModal(false)}>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Mã kho" value={form.code} disabled />
            <Input label="Tên kho" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Select 
              label="Loại kho" 
              value={form.type} 
              onChange={(e) => setForm({ ...form, type: Number(e.target.value) })}
              options={WH_TYPE_OPTIONS}
            />
            <Input label="Địa chỉ" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="col-span-2" />
          </div>
          <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
            <Btn variant="secondary" onClick={() => setShowEditModal(false)}>Hủy</Btn>
            <Btn onClick={handleUpdate} disabled={isProcessing}>Lưu thay đổi</Btn>
          </div>
        </Modal>
      )}

      {selected && !showEditModal && (
        <Modal title={`Chi tiết kho: ${selected.name}`} onClose={() => setSelected(null)} size="lg">
          <div className="grid grid-cols-2 gap-4">
             <div className="p-4 bg-slate-50 rounded-2xl">
                <p className="text-xs text-slate-500 mb-1 uppercase font-bold">Mã định danh</p>
                <p className="text-sm font-mono font-bold text-slate-800">{selected.code}</p>
             </div>
             <div className="p-4 bg-slate-50 rounded-2xl">
                <p className="text-xs text-slate-500 mb-1 uppercase font-bold">Loại hình</p>
                <p className="text-sm font-bold text-slate-800">{selected.type}</p>
             </div>
             <div className="p-4 bg-slate-50 rounded-2xl col-span-2">
                <p className="text-xs text-slate-500 mb-1 uppercase font-bold">Địa chỉ</p>
                <p className="text-sm font-medium text-slate-700">{selected.address || "—"}</p>
             </div>
          </div>
          <div className="mt-6 flex justify-end">
            <Btn variant="secondary" onClick={() => setSelected(null)}>Đóng</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}