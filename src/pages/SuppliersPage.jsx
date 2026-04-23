import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Badge, PageHeader, Btn, Input, Select, Table, Modal, Pagination } from "../components/ui";
import masterDataApi from "../api/masterDataApi";

const DEFAULT_FORM = {
  code: "",
  name: "",
  contactPerson: "",
  email: "",
  phone: "",
  address: "",
  taxCode: "",
};

export default function SuppliersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [suppliers, setSuppliers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const pageSize = 10;

  const loadSuppliers = async () => {
    setLoading(true);
    try {
      const response = await masterDataApi.getSuppliers({
        page,
        pageSize,
        search: search || undefined,
      });
      setSuppliers(response?.data?.items || []);
      setTotal(response?.data?.totalCount || 0);
    } catch (error) {
      toast.error(error.message || "Không tải được danh sách NCC");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, [page, search]);

  const handleOpenCreate = () => {
    setForm(DEFAULT_FORM);
    setSelected(null);
    setShowModal(true);
  };

  const handleOpenEdit = (item) => {
    setForm({
      code: item.code || "",
      name: item.name,
      contactPerson: item.contactPerson || "",
      email: item.email || "",
      phone: item.phone || "",
      address: item.address || "",
      taxCode: item.taxCode || "",
    });
    setSelected(item);
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.code.trim()) {
      toast.error("Vui lòng nhập tên và mã nhà cung cấp");
      return;
    }
    setSaving(true);
    try {
      if (selected) {
        await masterDataApi.updateSupplier(selected.id, form);
        toast.success("Cập nhật nhà cung cấp thành công");
      } else {
        await masterDataApi.createSupplier(form);
        toast.success("Tạo nhà cung cấp thành công");
      }
      setShowModal(false);
      loadSuppliers();
    } catch (error) {
      toast.error(error.message || "Thao tác thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xác nhận xóa nhà cung cấp này?")) return;
    try {
      await masterDataApi.deleteSupplier(id);
      toast.success("Xóa thành công");
      loadSuppliers();
    } catch (error) {
      toast.error(error.message || "Xóa thất bại");
    }
  };

  return (
    <div>
      <PageHeader
        title="Quản lý Nhà cung cấp"
        subtitle="Đối tác cung ứng hàng hóa cho chuỗi cung ứng"
        action={<Btn onClick={handleOpenCreate}>+ Thêm NCC mới</Btn>}
      />

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex gap-3">
          <Input
            placeholder="Tìm theo tên, mã, email hoặc số điện thoại..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="flex-1"
          />
        </div>
        <Table
          emptyMsg={loading ? "Đang tải dữ liệu..." : "Không tìm thấy nhà cung cấp"}
          columns={[
            { key: "code", label: "Mã NCC", render: (v) => <span className="font-mono font-bold text-slate-800">{v}</span> },
            { key: "name", label: "Tên đối tác", render: (v) => <span className="font-semibold text-blue-700">{v}</span> },
            { key: "contactPerson", label: "Người liên hệ" },
            { key: "phone", label: "Số điện thoại", render: (v) => <span className="font-medium">{v || "—"}</span> },
            { key: "email", label: "Email" },
            { key: "taxCode", label: "MST", render: (v) => <span className="text-xs bg-slate-100 px-1.5 py-0.5 rounded font-mono">{v || "—"}</span> },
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
          data={suppliers}
        />
        <Pagination page={page} total={total} pageSize={pageSize} onChange={setPage} />
      </div>

      {showModal && (
        <Modal title={selected ? "Cập nhật Nhà cung cấp" : "Đăng ký Nhà cung cấp mới"} onClose={() => setShowModal(false)} size="lg">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Mã nhà cung cấp *"
              placeholder="NCC001"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              disabled={!!selected}
            />
            <Input
              label="Tên nhà cung cấp *"
              placeholder="Công ty TNHH Giải pháp Logistics"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label="Người liên hệ"
              placeholder="Nguyễn Văn A"
              value={form.contactPerson}
              onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
            />
            <Input
              label="Số điện thoại"
              placeholder="090 123 4567"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              label="Email"
              type="email"
              placeholder="contact@supplier.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Mã số thuế"
              placeholder="0101234567"
              value={form.taxCode}
              onChange={(e) => setForm({ ...form, taxCode: e.target.value })}
            />
            <Input
              label="Địa chỉ trụ sở"
              placeholder="Số 123, Đường ABC, TP. HCM"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="col-span-2"
            />
          </div>
          <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Hủy</Btn>
            <Btn onClick={handleSubmit} disabled={saving}>{saving ? "Đang xử lý..." : "Xác nhận lưu"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
