import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Badge, PageHeader, Btn, Input, Select, Table, Modal, Pagination, fmt, fmtCurrency } from "../components/ui";
import { useProducts } from "../features/master-data/api/useProducts";
import { useQueryClient } from "@tanstack/react-query";
import masterDataApi from "../api/masterDataApi";
import productApi from "../api/productApi";

// Lấy origin của backend (bỏ "/api" nếu có) để build URL ảnh đúng
const IMAGE_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://localhost:7248/api')
  .replace(/\/api\/?$/, '');

/**
 * Chuyển imageUrl tương đối ("/images/products/...") thành URL tuyệt đối.
 * Nếu đã là URL đầy đủ thì giữ nguyên.
 */
const getImageUrl = (imageUrl) => {
  if (!imageUrl) return null;
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) return imageUrl;
  return `${IMAGE_BASE_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
};

const DEFAULT_FORM = {
  sku: "",
  barcode: "",
  productName: "",
  categoryId: "",
  baseUomId: "",
  minStockQty: 0,
  maxStockQty: 0,
  reorderPoint: 0,
  weight: "",
  dimensions: "",
  shelfLifeDays: "",
  isLotTracked: false,
  isSerialTracked: false,
  isActive: true,
};

const toNumberOrNull = (value) => {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const buildCreatePayload = (form) => ({
  sku: form.sku.trim(),
  barcode: form.barcode.trim() || null,
  productName: form.productName.trim(),
  categoryId: toNumberOrNull(form.categoryId),
  baseUomId: toNumber(form.baseUomId),
  minStockQty: toNumber(form.minStockQty),
  maxStockQty: toNumber(form.maxStockQty),
  reorderPoint: toNumber(form.reorderPoint),
  weight: toNumberOrNull(form.weight),
  dimensions: form.dimensions.trim() || null,
  isLotTracked: form.isLotTracked,
  isSerialTracked: form.isSerialTracked,
  shelfLifeDays: toNumberOrNull(form.shelfLifeDays),
  imageUrl: null,
});

const buildUpdatePayload = (form, currentImageUrl) => ({
  barcode: form.barcode.trim() || null,
  productName: form.productName.trim(),
  categoryId: toNumberOrNull(form.categoryId),
  baseUomId: toNumber(form.baseUomId),
  minStockQty: toNumber(form.minStockQty),
  maxStockQty: toNumber(form.maxStockQty),
  reorderPoint: toNumber(form.reorderPoint),
  weight: toNumberOrNull(form.weight),
  dimensions: form.dimensions.trim() || null,
  isLotTracked: form.isLotTracked,
  isSerialTracked: form.isSerialTracked,
  shelfLifeDays: toNumberOrNull(form.shelfLifeDays),
  imageUrl: currentImageUrl || null,
  isActive: form.isActive,
});

const mapDetailToForm = (product) => ({
  sku: product?.sku || "",
  barcode: product?.barcode || "",
  productName: product?.productName || "",
  categoryId: product?.categoryId ? String(product.categoryId) : "",
  baseUomId: product?.baseUomId ? String(product.baseUomId) : "",
  minStockQty: product?.minStockQty ?? 0,
  maxStockQty: product?.maxStockQty ?? 0,
  reorderPoint: product?.reorderPoint ?? 0,
  weight: product?.weight ?? "",
  dimensions: product?.dimensions || "",
  shelfLifeDays: product?.shelfLifeDays ?? "",
  isLotTracked: !!product?.isLotTracked,
  isSerialTracked: !!product?.isSerialTracked,
  isActive: product?.isActive ?? true,
});

const normalizeStockRows = (items = []) =>
  items.map((item) => ({
    ...item,
    warehouseCode: item.warehouseName,
  }));

function ProductFormModal({ title, form, categories, uoms, saving, onChange, onSubmit, onClose, submitLabel, isEdit = false }) {
  return (
    <Modal title={title} onClose={onClose}>
      <div className="grid grid-cols-2 gap-4">
        <Input label="SKU *" placeholder="SKU-001" value={form.sku} onChange={(e) => onChange("sku", e.target.value)} disabled={isEdit} />
        <Input label="Barcode" placeholder="8936001001234" value={form.barcode} onChange={(e) => onChange("barcode", e.target.value)} />
        <Input label="Tên sản phẩm *" placeholder="Tên sản phẩm..." value={form.productName} onChange={(e) => onChange("productName", e.target.value)} className="col-span-2" />
        <Select
          label="Danh mục"
          value={form.categoryId}
          onChange={(e) => onChange("categoryId", e.target.value)}
          options={[{ value: "", label: "— Chọn danh mục —" }, ...categories.map((item) => ({ value: String(item.id), label: item.name }))]}
        />
        <Select
          label="Đơn vị tính cơ sở *"
          value={form.baseUomId}
          onChange={(e) => onChange("baseUomId", e.target.value)}
          options={[{ value: "", label: "— Chọn đơn vị —" }, ...uoms.map((item) => ({ value: String(item.id), label: `${item.code} - ${item.name}` }))]}
        />
        <Input label="Tồn kho tối thiểu" type="number" value={form.minStockQty} onChange={(e) => onChange("minStockQty", e.target.value)} />
        <Input label="Tồn kho tối đa" type="number" value={form.maxStockQty} onChange={(e) => onChange("maxStockQty", e.target.value)} />
        <Input label="Điểm đặt hàng" type="number" value={form.reorderPoint} onChange={(e) => onChange("reorderPoint", e.target.value)} />
        <Input label="Khối lượng" type="number" value={form.weight} onChange={(e) => onChange("weight", e.target.value)} />
        <Input label="Kích thước" placeholder="10x20x30" value={form.dimensions} onChange={(e) => onChange("dimensions", e.target.value)} />
        <Input label="Hạn sử dụng (ngày)" type="number" value={form.shelfLifeDays} onChange={(e) => onChange("shelfLifeDays", e.target.value)} />
        <div className="col-span-2">
          <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Hình ảnh sản phẩm</label>
          <div className="flex items-start gap-4">
            {form.imagePreview ? (
              <div className="relative flex-shrink-0">
                <img src={form.imagePreview} alt="Preview" className="h-24 w-24 rounded-xl object-cover border border-slate-200 shadow-sm" />
                <button
                  type="button"
                  onClick={() => onChange("imageFile", null)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center hover:bg-red-600 shadow"
                  title="Xóa ảnh"
                >×</button>
              </div>
            ) : (
              <div className="h-24 w-24 rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-400 flex-shrink-0 bg-slate-50 text-xs text-center px-2">
                Chưa có ảnh
              </div>
            )}
            <div className="flex-1">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => onChange("imageFile", e.target.files?.[0] || null)}
                className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm bg-white/50"
              />
              <p className="text-xs text-slate-400 mt-1">Định dạng: JPG, PNG, WebP. Tối đa 5MB.</p>
            </div>
          </div>
        </div>
        {isEdit && (
          <div className="col-span-2">
            <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
              <input type="checkbox" className="rounded" checked={form.isActive} onChange={(e) => onChange("isActive", e.target.checked)} />
              Kích hoạt sản phẩm
            </label>
          </div>
        )}
        <div className="col-span-2 flex gap-4">
          <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
            <input type="checkbox" className="rounded" checked={form.isLotTracked} onChange={(e) => onChange("isLotTracked", e.target.checked)} />
            Theo dõi theo lô hàng
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
            <input type="checkbox" className="rounded" checked={form.isSerialTracked} onChange={(e) => onChange("isSerialTracked", e.target.checked)} />
            Theo dõi serial number
          </label>
        </div>
      </div>
      <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
        <Btn variant="secondary" onClick={onClose}>Hủy</Btn>
        <Btn onClick={onSubmit} disabled={saving}>{saving ? "Đang lưu..." : submitLabel}</Btn>
      </div>
    </Modal>
  );
}

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState(null);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [selectedStock, setSelectedStock] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [form, setForm] = useState(DEFAULT_FORM);
  const pageSize = 20;

  const { data: productsRes, isLoading: loading } = useProducts({
    page,
    pageSize: 20,
    search,
    categoryId: categoryFilter || undefined,
    status: statusFilter || undefined,
  });

  const { data: categoriesRes } = useQuery({
    queryKey: ["master-data", "categories"],
    queryFn: () => masterDataApi.getCategories({ page: 1, pageSize: 100 }),
  });

  const { data: uomRes } = useQuery({
    queryKey: ["master-data", "uoms"],
    queryFn: () => masterDataApi.getUoms(),
  });

  const queryClient = useQueryClient();
  const products = productsRes?.data?.items || [];
  const total = productsRes?.data?.totalCount || 0;
  const categories = categoriesRes?.data?.items || [];
  const uoms = uomRes?.data || [];

  const categoryOptions = useMemo(
    () => [{ value: "", label: "Tất cả danh mục" }, ...categories.map((item) => ({ value: String(item.id), label: item.name }))],
    [categories]
  );

  const canDelete = useMemo(() => {
    try {
      const user = JSON.parse(localStorage.getItem("wms_user") || "null");
      return user?.role === "Admin";
    } catch {
      return false;
    }
  }, []);


  const loadProductDetail = async (productId) => {
    setDetailLoading(true);
    try {
      const [detailRes, stockRes] = await Promise.all([productApi.getById(productId), productApi.getStock(productId)]);
      setSelectedDetail(detailRes?.data || null);
      setSelectedStock(normalizeStockRows(stockRes?.data || []));
    } catch (error) {
      toast.error(error.message || "Không tải được chi tiết sản phẩm");
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    // Other non-RQ data if any
  }, []);

  const handleChangeForm = (field, value) => {
    if (field === "imageFile") {
      setForm((prev) => ({
        ...prev,
        imageFile: value,
        // value=null means user cleared; wipe preview too
        imagePreview: value ? URL.createObjectURL(value) : null,
        imageUrl: value === null ? null : prev.imageUrl,
      }));
      return;
    }

    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleOpenCreate = () => {
    setForm({ ...DEFAULT_FORM, imageFile: null, imagePreview: null });
    setShowCreateModal(true);
  };

  const handleRowClick = async (row) => {
    setSelected(row);
    await loadProductDetail(row.id);
  };

  const handleOpenEdit = () => {
    if (!selectedDetail) return;
    setForm(mapDetailToForm(selectedDetail));
    setForm((prev) => ({ ...prev, imageFile: null, imagePreview: getImageUrl(selectedDetail.imageUrl) || null }));
    setShowEditModal(true);
  };

  const handleCreate = async () => {
    if (!form.sku.trim() || !form.productName.trim() || !form.baseUomId) {
      toast.error("Vui lòng nhập SKU, tên sản phẩm và đơn vị tính");
      return;
    }

    setSaving(true);
    try {
      const created = await productApi.create(buildCreatePayload(form));
      const productId = created?.data?.id;
      if (productId && form.imageFile) {
        await productApi.uploadImage(productId, form.imageFile);
      }
      toast.success("Tạo sản phẩm thành công");
      setShowCreateModal(false);
      setPage(1);
      await queryClient.invalidateQueries({ queryKey: ["master-data", "products"] });
    } catch (error) {
      toast.error(error.message || "Tạo sản phẩm thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!selectedDetail) return;

    if (!form.productName.trim() || !form.baseUomId) {
      toast.error("Vui lòng nhập tên sản phẩm và đơn vị tính");
      return;
    }

    setSaving(true);
    try {
      await productApi.update(selectedDetail.id, buildUpdatePayload(form, selectedDetail.imageUrl));
      if (form.imageFile) {
        await productApi.uploadImage(selectedDetail.id, form.imageFile);
      }
      toast.success("Cập nhật sản phẩm thành công");
      setShowEditModal(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["master-data", "products"] }),
        loadProductDetail(selectedDetail.id)
      ]);
    } catch (error) {
      toast.error(error.message || "Cập nhật sản phẩm thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedDetail) return;

    const confirmed = window.confirm(`Xóa sản phẩm ${selectedDetail.productName}?`);
    if (!confirmed) return;

    try {
      await productApi.remove(selectedDetail.id);
      toast.success("Xóa sản phẩm thành công");
      setSelected(null);
      setSelectedDetail(null);
      setSelectedStock([]);
      await queryClient.invalidateQueries({ queryKey: ["master-data", "products"] });
    } catch (error) {
      toast.error(error.message || "Xóa sản phẩm thất bại");
    }
  };

  return (
    <div>
      <PageHeader title="Danh mục sản phẩm" subtitle={loading ? "Đang tải dữ liệu..." : `${fmt(total)} sản phẩm`} action={<Btn onClick={handleOpenCreate}>+ Tạo sản phẩm</Btn>} />

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
        <div className="px-4 py-3 border-b border-slate-100 flex gap-3">
          <Input
            placeholder="Tìm SKU, barcode, tên sản phẩm..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="flex-1"
          />
          <Select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            options={categoryOptions}
            className="w-44"
          />
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "", label: "Tất cả trạng thái" },
              { value: "1", label: "Đang hoạt động" },
              { value: "0", label: "Ngưng" },
            ]}
            className="w-40"
          />
        </div>

        <Table
          onRowClick={handleRowClick}
          emptyMsg={loading ? "Đang tải dữ liệu..." : "Không có dữ liệu"}
          columns={[
            {
              key: "imageUrl",
              label: "Ảnh",
              render: (v) =>
                v ? (
                  <img src={getImageUrl(v)} alt="product" className="h-10 w-10 rounded-lg object-cover border border-slate-200" />
                ) : (
                  <div className="h-10 w-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 text-xs">
                    N/A
                  </div>
                ),
            },
            { key: "sku", label: "SKU" },
            { key: "productName", label: "Tên sản phẩm" },
            { key: "categoryName", label: "Danh mục", render: (v) => v || "—" },
            { key: "baseUomCode", label: "ĐVT" },
            { key: "minStockQty", label: "Hạn mức tồn", render: (v) => fmt(v || 0) },
            { key: "reorderPoint", label: "Điểm đặt hàng", render: (v) => fmt(v || 0) },
            { key: "weight", label: "Khối lượng", render: (v) => (v ? fmt(v) : "—") },
            { key: "isLotTracked", label: "Theo lô", render: (v) => <Badge color={v ? "blue" : "gray"}>{v ? "Có" : "Không"}</Badge> },
            { key: "isActive", label: "Trạng thái", render: (v) => <Badge color={v ? "green" : "red"}>{v ? "Đang bán" : "Ngừng bán"}</Badge> },
          ]}
          data={products}
        />

        <Pagination page={page} total={total} pageSize={pageSize} onChange={setPage} />
      </div>

      {selected && (
        <Modal title={`Chi tiết: ${selected.productName}`} onClose={() => setSelected(null)} size="lg">
          {detailLoading || !selectedDetail ? (
            <div className="py-10 text-center text-slate-500">Đang tải chi tiết sản phẩm...</div>
          ) : (
            <>
              {selectedDetail.imageUrl && (
                <div className="mb-5 flex justify-center">
                  <img
                    src={getImageUrl(selectedDetail.imageUrl)}
                    alt={selectedDetail.productName}
                    className="h-48 w-full max-w-xs rounded-2xl object-cover border border-slate-200 shadow-sm"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 mb-5">
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-xs text-slate-500 mb-1">SKU</p>
                  <p className="font-mono font-semibold text-slate-700">{selectedDetail.sku}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-xs text-slate-500 mb-1">Barcode</p>
                  <p className="font-mono font-semibold text-slate-700">{selectedDetail.barcode || "—"}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-xs text-slate-500 mb-1">Tồn kho hiện tại</p>
                  <p className={`text-xl font-bold ${selectedDetail.totalQtyOnHand < selectedDetail.minStockQty ? "text-red-600" : "text-emerald-600"}`}>
                    {fmt(selectedDetail.totalQtyOnHand)} {selectedDetail.baseUomCode}
                  </p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-xs text-slate-500 mb-1">Đã giữ chỗ</p>
                  <p className="text-xl font-bold text-slate-700">{fmt(selectedDetail.totalQtyReserved)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-5">
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-xs text-slate-500 mb-1">Danh mục</p>
                  <p className="font-semibold text-slate-700">{selectedDetail.categoryName || "—"}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-xs text-slate-500 mb-1">Đặc tính</p>
                  <p className="font-semibold text-slate-700">
                    {selectedDetail.isLotTracked ? "Theo lô" : "Không theo lô"}
                    {selectedDetail.isSerialTracked ? " / Theo serial" : ""}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <h4 className="text-sm font-semibold text-slate-600 mb-3">Tồn theo vị trí</h4>
                <Table
                  columns={[
                    { key: "warehouseCode", label: "Kho" },
                    { key: "locationCode", label: "Vị trí" },
                    { key: "lotNumber", label: "Số lô", render: (v) => v || "—" },
                    { key: "qtyOnHand", label: "Tồn kho", render: (v) => fmt(v) },
                    { key: "qtyReserved", label: "Đã giữ", render: (v) => fmt(v) },
                    { key: "unitCost", label: "Đơn giá", render: (v) => fmtCurrency(v || 0) },
                  ]}
                  data={selectedStock}
                />
              </div>

              <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-100">
                <Btn variant="secondary" onClick={() => setSelected(null)}>Đóng</Btn>
                <Btn onClick={handleOpenEdit}>Chỉnh sửa</Btn>
                {canDelete && <Btn variant="danger" onClick={handleDelete}>Xóa</Btn>}
              </div>
            </>
          )}
        </Modal>
      )}

      {showCreateModal && (
        <ProductFormModal
          title="Tạo sản phẩm mới"
          form={form}
          categories={categories}
          uoms={uoms}
          saving={saving}
          onChange={handleChangeForm}
          onSubmit={handleCreate}
          onClose={() => setShowCreateModal(false)}
          submitLabel="Lưu sản phẩm"
        />
      )}

      {showEditModal && (
        <ProductFormModal
          title="Cập nhật sản phẩm"
          form={form}
          categories={categories}
          uoms={uoms}
          saving={saving}
          onChange={handleChangeForm}
          onSubmit={handleUpdate}
          onClose={() => setShowEditModal(false)}
          submitLabel="Lưu thay đổi"
          isEdit
        />
      )}
    </div>
  );
}