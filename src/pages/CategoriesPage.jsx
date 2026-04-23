import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Badge, PageHeader, Btn, Input, Select, Table, Modal, Pagination } from "../components/ui";
import masterDataApi from "../api/masterDataApi";

const DEFAULT_FORM = {
  name: "",
  code: "",
  description: "",
  parentId: null,
};

export default function CategoriesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const pageSize = 10;

  const loadCategories = async () => {
    setLoading(true);
    try {
      const response = await masterDataApi.getCategories({
        page,
        pageSize,
        search: search || undefined,
      });
      setCategories(response?.data?.items || []);
      setTotal(response?.data?.totalCount || 0);
    } catch (error) {
      toast.error(error.message || "Không tải được danh mục");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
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
      parentId: item.parentId || null,
    });
    setSelected(item);
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.error("Vui lòng nhập tên danh mục");
      return;
    }
    setSaving(true);
    try {
      if (selected) {
        await masterDataApi.updateCategory(selected.id, form);
        toast.success("Cập nhật danh mục thành công");
      } else {
        await masterDataApi.createCategory(form);
        toast.success("Tạo danh mục thành công");
      }
      setShowModal(false);
      loadCategories();
    } catch (error) {
      toast.error(error.message || "Thao tác thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa danh mục này?")) return;
    try {
      await masterDataApi.deleteCategory(id);
      toast.success("Xóa danh mục thành công");
      loadCategories();
    } catch (error) {
      toast.error(error.message || "Xóa thất bại");
    }
  };

  return (
    <div>
      <PageHeader
        title="Danh mục sản phẩm"
        subtitle="Quản lý phân loại sản phẩm trong hệ thống"
        action={<Btn onClick={handleOpenCreate}>+ Thêm danh mục</Btn>}
      />

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex gap-3">
          <Input
            placeholder="Tìm theo tên hoặc mã danh mục..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="flex-1"
          />
        </div>
        <Table
          emptyMsg={loading ? "Đang tải dữ liệu..." : "Không tìm thấy danh mục"}
          columns={[
            { key: "code", label: "Mã danh mục", render: (v) => <span className="font-mono font-bold text-blue-600">{v || "—"}</span> },
            { key: "name", label: "Tên danh mục", render: (v) => <span className="font-semibold">{v}</span> },
            { key: "description", label: "Mô tả", render: (v) => <span className="text-slate-500 text-sm truncate max-w-xs block">{v || "—"}</span> },
            { key: "productCount", label: "Số sản phẩm", render: (v) => v || 0 },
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
          data={categories}
        />
        <Pagination page={page} total={total} pageSize={pageSize} onChange={setPage} />
      </div>

      {showModal && (
        <Modal title={selected ? "Cập nhật danh mục" : "Tạo danh mục mới"} onClose={() => setShowModal(false)}>
          <div className="grid grid-cols-1 gap-4">
            <Input
              label="Tên danh mục *"
              placeholder="Điện gia dụng, Thực phẩm..."
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label="Mã danh mục"
              placeholder="CAT-001"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
            />
            <Input
              label="Mô tả"
              placeholder="Mô tả chi tiết về nhóm sản phẩm này..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <Select
              label="Danh mục cha"
              value={form.parentId || ""}
              onChange={(e) => setForm({ ...form, parentId: e.target.value || null })}
              options={[
                { value: "", label: "— Không có —" },
                ...categories.filter(c => c.id !== selected?.id).map(c => ({ value: String(c.id), label: c.name }))
              ]}
            />
          </div>
          <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Hủy</Btn>
            <Btn onClick={handleSubmit} disabled={saving}>{saving ? "Đang lưu..." : "Xác nhận"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
