import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Badge, PageHeader, Btn, Input, Select, Table, Modal, Pagination, fmtCurrency, fmtDate } from "../../components/ui";
import { SalesOrderFormModal } from "../../components/orders/OrderModals";
import orderApi from "../../api/orderApi";
import masterDataApi from "../../api/masterDataApi";
import productApi from "../../api/productApi";

const SO_STATUS_COLOR = {
  Draft: "gray",
  Confirmed: "blue",
  PartialPicked: "amber",
  FullyPicked: "teal",
  Shipped: "purple",
  Delivered: "green",
  Cancelled: "red",
};

const DEFAULT_SO_FORM = {
  customerName: "",
  customerPhone: "",
  shippingAddress: "",
  warehouseId: "",
  orderDate: "",
  requiredDeliveryDate: "",
  shippingFee: "0",
  note: "",
  productId: "",
  orderedQty: "",
  unitPrice: "",
};

export default function SalesOrdersPage() {
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState("");
  const [search, setSearch] = useState("");
  const [salesOrders, setSalesOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [selectedLines, setSelectedLines] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [form, setForm] = useState(DEFAULT_SO_FORM);
  const [showEditModal, setShowEditModal] = useState(false);
  const pageSize = 10;

  const loadLookups = async () => {
    try {
      const [warehouseRes, productRes] = await Promise.all([
        masterDataApi.getWarehouses(),
        productApi.list({ page: 1, pageSize: 100 }),
      ]);
      setWarehouses(warehouseRes?.data || []);
      setProducts(productRes?.data?.items || []);
    } catch (error) {
      toast.error(error.message || "Không tải được dữ liệu tham chiếu");
    }
  };

  const loadSalesOrders = async () => {
    setLoading(true);
    try {
      const response = await orderApi.getAllSalesOrders({
        page,
        pageSize,
        search,
        status: filterStatus || undefined,
      });
      setSalesOrders(response?.data?.items || []);
      setTotal(response?.data?.totalCount || 0);
    } catch (error) {
      toast.error(error.message || "Không tải được đơn bán hàng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLookups();
  }, []);

  useEffect(() => {
    loadSalesOrders();
  }, [page, search, filterStatus]);

  const handleFormChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreate = async () => {
    if (!form.customerName.trim() || !form.shippingAddress.trim() || !form.warehouseId || !form.orderDate || !form.productId || !form.orderedQty || !form.unitPrice) {
      toast.error("Vui lòng nhập đầy đủ thông tin SO");
      return;
    }

    setSaving(true);
    try {
      await orderApi.createSalesOrder({
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone || null,
        shippingAddress: form.shippingAddress.trim(),
        warehouseId: Number(form.warehouseId),
        orderDate: form.orderDate,
        requiredDeliveryDate: form.requiredDeliveryDate || null,
        shippingFee: Number(form.shippingFee || 0),
        note: form.note || null,
        lines: [
          {
            productId: Number(form.productId),
            orderedQty: Number(form.orderedQty),
            unitPrice: Number(form.unitPrice),
          },
        ],
      });
      toast.success("Tạo SO thành công");
      setShowModal(false);
      setForm(DEFAULT_SO_FORM);
      setPage(1);
      await loadSalesOrders();
    } catch (error) {
      toast.error(error.message || "Tạo SO thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleOpenDetail = async (row) => {
    setSelected(row);
    setDetailLoading(true);
    try {
      const [detailRes, linesRes] = await Promise.all([
        orderApi.getSalesOrderById(row.id),
        orderApi.getSalesOrderLines(row.id),
      ]);
      setSelected(detailRes?.data || row);
      setSelectedLines(linesRes?.data || []);
    } catch (error) {
      toast.error(error.message || "Không tải được chi tiết SO");
    } finally {
      setDetailLoading(false);
    }
  };

  const handleConfirm = async (id) => {
    try {
      await orderApi.confirmSalesOrder(id);
      toast.success("Duyệt SO thành công");
      await loadSalesOrders();
      if (selected?.id === id) {
        await handleOpenDetail({ id });
      }
    } catch (error) {
      toast.error(error.message || "Duyệt SO thất bại");
    }
  };

  const handleOpenEdit = async (e, so) => {
    e.stopPropagation();
    setForm({
      customerName: so.customerName,
      customerPhone: so.customerPhone || "",
      shippingAddress: so.shippingAddress,
      warehouseId: String(so.warehouseId),
      orderDate: so.orderDate?.split("T")[0] || "",
      requiredDeliveryDate: so.requiredDeliveryDate?.split("T")[0] || "",
      shippingFee: String(so.shippingFee || 0),
      note: so.note || "",
      productId: "",
      orderedQty: 0,
      unitPrice: 0,
    });
    setSelected(so);
    setShowEditModal(true);
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      await orderApi.updateSalesOrder(selected.id, {
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        shippingAddress: form.shippingAddress,
        warehouseId: Number(form.warehouseId),
        orderDate: form.orderDate,
        requiredDeliveryDate: form.requiredDeliveryDate || null,
        shippingFee: Number(form.shippingFee),
        note: form.note || null,
      });
      toast.success("Cập nhật SO thành công");
      setShowEditModal(false);
      await loadSalesOrders();
    } catch (error) {
      toast.error(error.message || "Cập nhật thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Xác nhận xóa đơn bán hàng này?")) return;
    try {
      await orderApi.deleteSalesOrder(id);
      toast.success("Đã xóa SO");
      await loadSalesOrders();
    } catch (error) {
      toast.error(error.message || "Xóa thất bại");
    }
  };

  return (
    <div>
      <PageHeader title="Đơn bán hàng (SO)" subtitle="Sales Orders management" action={<Btn onClick={() => setShowModal(true)}>+ Tạo SO mới</Btn>} />

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex gap-3">
          <Input placeholder="Tìm số SO, tên khách hàng..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="flex-1" />
          <Select
            value={filterStatus}
            onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
            options={[
              { value: "", label: "Tất cả trạng thái" },
              { value: "Draft", label: "Nháp" },
              { value: "Confirmed", label: "Đã xác nhận" },
              { value: "PartialPicked", label: "Đã Pick một phần" },
              { value: "FullyPicked", label: "Đã Pick xong" },
              { value: "Shipped", label: "Đã xuất kho" },
              { value: "Delivered", label: "Đã giao hàng" },
              { value: "Cancelled", label: "Đã hủy" },
            ]}
            className="w-48"
          />
        </div>
        <Table
          onRowClick={handleOpenDetail}
          emptyMsg={loading ? "Đang tải dữ liệu..." : "Không có đơn bán hàng"}
          columns={[
            { key: "soNumber", label: "Số SO" },
            { key: "customerName", label: "Khách hàng" },
            { key: "warehouseName", label: "Kho xuất" },
            { key: "status", label: "Trạng thái", render: (v) => <Badge color={SO_STATUS_COLOR[v] || "gray"}>{v}</Badge> },
            { key: "orderDate", label: "Ngày đặt", render: (v) => fmtDate(v) },
            { key: "requiredDeliveryDate", label: "Ngày giao", render: (v) => (v ? fmtDate(v) : "—") },
            { key: "totalAmount", label: "Tổng tiền", render: (v) => fmtCurrency(v) },
            { key: "trackingNumber", label: "Mã vận đơn", render: (v) => v ? <span className="font-mono text-xs text-blue-600">{v}</span> : "—" },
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
          data={salesOrders}
        />
        <Pagination page={page} total={total} pageSize={pageSize} onChange={setPage} />
      </div>

      {showModal && (
        <SalesOrderFormModal
          form={form}
          warehouses={warehouses}
          products={products}
          saving={saving}
          onChange={handleFormChange}
          onSubmit={handleCreate}
          onClose={() => setShowModal(false)}
        />
      )}

      {showEditModal && (
        <SalesOrderFormModal
          form={form}
          warehouses={warehouses}
          isEdit
          saving={saving}
          onChange={handleFormChange}
          onSubmit={handleUpdate}
          onClose={() => setShowEditModal(false)}
        />
      )}

      {selected && (
        <Modal title={`Chi tiết SO: ${selected.soNumber || selected.id}`} onClose={() => setSelected(null)} size="lg">
          {detailLoading ? (
            <div className="py-10 text-center text-slate-500">Đang tải chi tiết SO...</div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-4 mb-5">
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Khách hàng</p>
                  <p className="font-semibold text-slate-700">{selected.customerName}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Kho xuất</p>
                  <p className="font-semibold text-slate-700">{selected.warehouseName}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Trạng thái</p>
                  <Badge color={SO_STATUS_COLOR[selected.status] || "gray"}>{selected.status}</Badge>
                </div>
              </div>
              <Table
                columns={[
                  { key: "sku", label: "SKU" },
                  { key: "productName", label: "Sản phẩm" },
                  { key: "orderedQty", label: "SL đặt" },
                  { key: "pickedQty", label: "SL đã lấy" },
                  { key: "unitPrice", label: "Đơn giá", render: (v) => fmtCurrency(v) },
                  { key: "totalPrice", label: "Thành tiền", render: (v) => fmtCurrency(v) },
                ]}
                data={selectedLines}
              />
              <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-100">
                <Btn variant="secondary" onClick={() => setSelected(null)}>Đóng</Btn>
                {selected.status === "Draft" && <Btn onClick={() => handleConfirm(selected.id)}>Duyệt SO</Btn>}
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
