import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Badge, PageHeader, Btn, Input, Select, Table, Modal, Pagination } from "../components/ui";
import masterDataApi from "../api/masterDataApi";

const DEFAULT_FORM = {
  name: "",
  code: "",
  description: "",
};

export default function UomPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [uoms, setUoms] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const pageSize = 10;

  const loadUoms = async () => {
    setLoading(true);
    try {
      const response = await masterDataApi.getUoms({
        page,
        pageSize,
        search: search || undefined,
      });
      setUoms(response?.data?.items || []);
      setTotal(response?.data?.totalCount || 0);
    } catch (error) {
      toast.error(error.message || "Không tải được đơn vị tính");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUoms();
  }, [page, search]);

  const handleOpenCreate = () => {
    setForm(DEFAULT_FORM);
    setSelected(null);
    setShowModal(true);
  };

  const handleOpenEdit = (item) => {
    setForm({
      name: item.name,
      code: item.code || "",
      description: item.description || "",
    });
    setSelected(item);
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.code.trim()) {
      toast.error("Vui lòng nhập tên và mã đơn vị tính");
      return;
    }
    setSaving(true);
    try {
      if (selected) {
        await masterDataApi.updateUom(selected.id, form);
        toast.success("Cập nhật đơn vị tính thành công");
      } else {
        await masterDataApi.createUom(form);
        toast.success("Tạo đơn vị tính thành công");
      }
      setShowModal(false);
      loadUoms();
    } catch (error) {
      toast.error(error.message || "Thao tác thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa đơn vị tính này?")) return;
    try {
      await masterDataApi.deleteUom(id);
      toast.success("Xóa thành công");
      loadUoms();
    } catch (error) {
      toast.error(error.message || "Xóa thất bại");
    }
  };

  return (
    <div>
      <PageHeader
        title="Đơn vị tính (UoM)"
        subtitle="Quản lý các đơn vị đo lường trong hệ thống"
        action={<Btn onClick={handleOpenCreate}>+ Thêm đơn vị tính</Btn>}
      />

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex gap-3">
          <Input
            placeholder="Tìm theo tên hoặc mã đơn vị..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="flex-1"
          />
        </div>
        <Table
          emptyMsg={loading ? "Đang tải dữ liệu..." : "Không tìm thấy đơn vị tính"}
          columns={[
            { key: "code", label: "Mã đơn vị", render: (v) => <span className="font-mono font-bold text-slate-800 uppercase tracking-wider">{v}</span> },
            { key: "name", label: "Tên hiển thị", render: (v) => <span className="font-semibold">{v}</span> },
            { key: "description", label: "Ghi chú/Mô tả", render: (v) => <span className="text-slate-500 text-sm">{v || "—"}</span> },
            {
              key: "id",
              label: "Thao tác",
              render: (_, row) => (
                <div className="flex gap-1">
                  <Btn size="xs" variant="secondary" onClick={() => handleOpenEdit(row)}>Sửa</Btn>
                  <Btn size="xs" variant="danger" onClick={() => handleDelete(row.id)}>Xóa</Btn>
                </div>
              ),
            },
          ]}
          data={uoms}
        />
        <Pagination page={page} total={total} pageSize={pageSize} onChange={setPage} />
      </div>

      {showModal && (
        <Modal title={selected ? "Cập nhật đơn vị tính" : "Thêm đơn vị tính mới"} onClose={() => setShowModal(false)}>
          <div className="grid grid-cols-1 gap-4">
            <Input
              label="Mã đơn vị *"
              placeholder="PCS, BOX, KG, L..."
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
            />
            <Input
              label="Tên hiển thị *"
              placeholder="Cái, Thùng, Kilogram..."
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label="Mô tả"
              placeholder="Ghi chú thêm về đơn vị tính này..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Hủy</Btn>
            <Btn onClick={handleSubmit} disabled={saving}>{saving ? "Đang thực hiện..." : "Lưu dữ liệu"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
