import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Badge, PageHeader, Btn, Input, Select, Table, Modal, Pagination, fmtCurrency, fmtDate } from "../../components/ui";
import { PurchaseOrderFormModal } from "../../components/orders/OrderModals";
import orderApi from "../../api/orderApi";
import masterDataApi from "../../api/masterDataApi";
import productApi from "../../api/productApi";

const PO_STATUS_COLOR = {
  Draft: "gray",
  Confirmed: "blue",
  PartialReceived: "amber",
  FullyReceived: "green",
  Closed: "teal",
  Cancelled: "red",
};

const DEFAULT_PO_FORM = {
  supplierId: "",
  warehouseId: "",
  orderDate: "",
  expectedDeliveryDate: "",
  currencyCode: "VND",
  note: "",
  productId: "",
  orderedQty: "",
  unitPrice: "",
};

export default function PurchaseOrdersPage() {
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState("");
  const [search, setSearch] = useState("");
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [suppliers, setSuppliers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [selectedLines, setSelectedLines] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [form, setForm] = useState(DEFAULT_PO_FORM);
  const [showEditModal, setShowEditModal] = useState(false);
  const pageSize = 10;

  const loadLookups = async () => {
    try {
      const [supplierRes, warehouseRes, productRes] = await Promise.all([
        masterDataApi.getSuppliers({ page: 1, pageSize: 100 }),
        masterDataApi.getWarehouses(),
        productApi.list({ page: 1, pageSize: 100 }),
      ]);
      setSuppliers(supplierRes?.data?.items || []);
      setWarehouses(warehouseRes?.data || []);
      setProducts(productRes?.data?.items || []);
    } catch (error) {
      toast.error(error.message || "Không tải được dữ liệu tham chiếu");
    }
  };

  const loadPurchaseOrders = async () => {
    setLoading(true);
    try {
      const response = await orderApi.getAllPurchaseOrders({
        page,
        pageSize,
        search,
        status: filterStatus || undefined,
      });
      setPurchaseOrders(response?.data?.items || []);
      setTotal(response?.data?.totalCount || 0);
    } catch (error) {
      toast.error(error.message || "Không tải được đơn mua hàng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLookups();
  }, []);

  useEffect(() => {
    loadPurchaseOrders();
  }, [page, search, filterStatus]);

  const handleFormChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreate = async () => {
    if (!form.supplierId || !form.warehouseId || !form.orderDate || !form.productId || !form.orderedQty || !form.unitPrice) {
      toast.error("Vui lòng nhập đầy đủ thông tin PO");
      return;
    }

    setSaving(true);
    try {
      await orderApi.createPurchaseOrder({
        supplierId: Number(form.supplierId),
        warehouseId: Number(form.warehouseId),
        orderDate: form.orderDate,
        expectedDeliveryDate: form.expectedDeliveryDate || null,
        currencyCode: form.currencyCode || "VND",
        note: form.note || null,
        lines: [
          {
            productId: Number(form.productId),
            orderedQty: Number(form.orderedQty),
            unitPrice: Number(form.unitPrice),
          },
        ],
      });
      toast.success("Tạo PO thành công");
      setShowModal(false);
      setForm(DEFAULT_PO_FORM);
      setPage(1);
      await loadPurchaseOrders();
    } catch (error) {
      toast.error(error.message || "Tạo PO thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleOpenEdit = async (e, po) => {
    e.stopPropagation();
    setForm({
      supplierId: String(po.supplierId),
      warehouseId: String(po.warehouseId),
      orderDate: po.orderDate?.split("T")[0] || "",
      expectedDeliveryDate: po.expectedDeliveryDate?.split("T")[0] || "",
      currencyCode: po.currencyCode || "VND",
      note: po.note || "",
      productId: "", 
      orderedQty: 0,
      unitPrice: 0,
    });
    setSelected(po);
    setShowEditModal(true);
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      await orderApi.updatePurchaseOrder(selected.id, {
        supplierId: Number(form.supplierId),
        warehouseId: Number(form.warehouseId),
        orderDate: form.orderDate,
        expectedDeliveryDate: form.expectedDeliveryDate || null,
        note: form.note || null,
      });
      toast.success("Cập nhật PO thành công");
      setShowEditModal(false);
      await loadPurchaseOrders();
    } catch (error) {
      toast.error(error.message || "Cập nhật thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Xác nhận xóa đơn mua hàng này?")) return;
    try {
      await orderApi.deletePurchaseOrder(id);
      toast.success("Đã xóa PO");
      await loadPurchaseOrders();
    } catch (error) {
      toast.error(error.message || "Xóa thất bại");
    }
  };

  const handleOpenDetail = async (row) => {
    setSelected(row);
    setDetailLoading(true);
    try {
      const [detailRes, linesRes] = await Promise.all([
        orderApi.getPurchaseOrderById(row.id),
        orderApi.getPurchaseOrderLines(row.id),
      ]);
      setSelected(detailRes?.data || row);
      setSelectedLines(linesRes?.data || []);
    } catch (error) {
      toast.error(error.message || "Không tải được chi tiết PO");
    } finally {
      setDetailLoading(false);
    }
  };

  const handleConfirm = async (id) => {
    try {
      await orderApi.confirmPurchaseOrder(id);
      toast.success("Duyệt PO thành công");
      await loadPurchaseOrders();
      if (selected?.id === id) {
        await handleOpenDetail({ id });
      }
    } catch (error) {
      toast.error(error.message || "Duyệt PO thất bại");
    }
  };

  return (
    <div>
      <PageHeader title="Đơn mua hàng (PO)" subtitle="Purchase Orders management" action={<Btn onClick={() => setShowModal(true)}>+ Tạo PO mới</Btn>} />

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex gap-3">
          <Input placeholder="Tìm số PO, nhà cung cấp..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="flex-1" />
          <Select
            value={filterStatus}
            onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
            options={[
              { value: "", label: "Tất cả trạng thái" },
              { value: "Draft", label: "Draft" },
              { value: "Confirmed", label: "Confirmed" },
              { value: "PartialReceived", label: "PartialReceived" },
              { value: "FullyReceived", label: "FullyReceived" },
              { value: "Cancelled", label: "Cancelled" },
            ]}
            className="w-48"
          />
        </div>
        <Table
          onRowClick={handleOpenDetail}
          emptyMsg={loading ? "Đang tải dữ liệu..." : "Không có đơn mua hàng"}
          columns={[
            { key: "poNumber", label: "Số PO" },
            { key: "supplierName", label: "Nhà cung cấp" },
            { key: "warehouseName", label: "Kho nhận" },
            { key: "status", label: "Trạng thái", render: (v) => <Badge color={PO_STATUS_COLOR[v] || "gray"}>{v}</Badge> },
            { key: "orderDate", label: "Ngày đặt", render: (v) => fmtDate(v) },
            { key: "expectedDeliveryDate", label: "Ngày giao dự kiến", render: (v) => (v ? fmtDate(v) : "—") },
            { key: "totalAmount", label: "Tổng tiền", render: (v) => fmtCurrency(v) },
            {
              key: "id",
              label: "Thao tác",
              render: (_, row) => (
                <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                  {row.status === "Draft" && (
                    <>
                      <Btn size="xs" onClick={() => handleConfirm(row.id)}>Duyệt</Btn>
                      <Btn size="xs" variant="secondary" onClick={(e) => handleOpenEdit(e, row)}>Sửa</Btn>
                      <Btn size="xs" variant="danger" onClick={(e) => handleDelete(e, row.id)}>Xóa</Btn>
                    </>
                  )}
                </div>
              ),
            },
          ]}
          data={purchaseOrders}
        />
        <Pagination page={page} total={total} pageSize={pageSize} onChange={setPage} />
      </div>

      {showModal && (
        <PurchaseOrderFormModal
          form={form}
          suppliers={suppliers}
          warehouses={warehouses}
          products={products}
          saving={saving}
          onChange={handleFormChange}
          onSubmit={handleCreate}
          onClose={() => setShowModal(false)}
        />
      )}

      {showEditModal && (
        <PurchaseOrderFormModal
          form={form}
          suppliers={suppliers}
          warehouses={warehouses}
          isEdit
          saving={saving}
          onChange={handleFormChange}
          onSubmit={handleUpdate}
          onClose={() => setShowEditModal(false)}
        />
      )}

      {selected && (
        <Modal title={`Chi tiết PO: ${selected.poNumber || selected.id}`} onClose={() => setSelected(null)} size="lg">
          {detailLoading ? (
            <div className="py-10 text-center text-slate-500">Đang tải chi tiết PO...</div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-4 mb-5">
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Nhà cung cấp</p>
                  <p className="font-semibold text-slate-700">{selected.supplierName}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Kho nhận</p>
                  <p className="font-semibold text-slate-700">{selected.warehouseName}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Trạng thái</p>
                  <Badge color={PO_STATUS_COLOR[selected.status] || "gray"}>{selected.status}</Badge>
                </div>
              </div>
              <Table
                columns={[
                  { key: "sku", label: "SKU" },
                  { key: "productName", label: "Sản phẩm" },
                  { key: "orderedQty", label: "SL đặt" },
                  { key: "receivedQty", label: "SL nhận" },
                  { key: "unitPrice", label: "Đơn giá", render: (v) => fmtCurrency(v) },
                  { key: "totalPrice", label: "Thành tiền", render: (v) => fmtCurrency(v) },
                ]}
                data={selectedLines}
              />
              <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-100">
                <Btn variant="secondary" onClick={() => setSelected(null)}>Đóng</Btn>
                {selected.status === "Draft" && <Btn onClick={() => handleConfirm(selected.id)}>Duyệt PO</Btn>}
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
