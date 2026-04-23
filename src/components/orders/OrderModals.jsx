import { Modal, Select, Input, Btn } from "../ui";

export function PurchaseOrderFormModal({ form, suppliers, warehouses, products, saving, onChange, onSubmit, onClose, isEdit = false }) {
  return (
    <Modal title={isEdit ? "Cập nhật đơn mua hàng" : "Tạo đơn mua hàng"} onClose={onClose} size="lg">
      <div className="grid grid-cols-2 gap-4 mb-5">
        <Select
          label="Nhà cung cấp *"
          value={form.supplierId}
          onChange={(e) => onChange("supplierId", e.target.value)}
          options={[{ value: "", label: "— Chọn NCC —" }, ...suppliers.map((item) => ({ value: String(item.id), label: `${item.code} - ${item.name}` }))]}
        />
        <Select
          label="Kho nhận hàng *"
          value={form.warehouseId}
          onChange={(e) => onChange("warehouseId", e.target.value)}
          options={[{ value: "", label: "— Chọn kho —" }, ...warehouses.map((item) => ({ value: String(item.id), label: item.name }))]}
        />
        <Input label="Ngày đặt hàng *" type="date" value={form.orderDate} onChange={(e) => onChange("orderDate", e.target.value)} />
        <Input label="Ngày giao dự kiến" type="date" value={form.expectedDeliveryDate} onChange={(e) => onChange("expectedDeliveryDate", e.target.value)} />
        <Input label="Ghi chú" value={form.note} onChange={(e) => onChange("note", e.target.value)} className="col-span-2" />
      </div>

      {!isEdit && (
        <>
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Dòng sản phẩm</h4>
          <div className="grid grid-cols-3 gap-4">
            <Select
              label="Sản phẩm *"
              value={form.productId}
              onChange={(e) => onChange("productId", e.target.value)}
              options={[{ value: "", label: "— Chọn sản phẩm —" }, ...products.map((item) => ({ value: String(item.id), label: `${item.sku} - ${item.productName}` }))]}
            />
            <Input label="Số lượng *" type="number" value={form.orderedQty} onChange={(e) => onChange("orderedQty", e.target.value)} />
            <Input label="Đơn giá *" type="number" value={form.unitPrice} onChange={(e) => onChange("unitPrice", e.target.value)} />
          </div>
        </>
      )}

      <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
        <Btn variant="secondary" onClick={onClose}>Hủy</Btn>
        <Btn onClick={onSubmit} disabled={saving}>{saving ? "Đang xử lý..." : isEdit ? "Lưu thay đổi" : "Tạo PO"}</Btn>
      </div>
    </Modal>
  );
}

export function SalesOrderFormModal({ form, warehouses, products, saving, onChange, onSubmit, onClose, isEdit = false }) {
  return (
    <Modal title={isEdit ? "Cập nhật đơn bán hàng" : "Tạo đơn bán hàng"} onClose={onClose} size="lg">
      <div className="grid grid-cols-2 gap-4 mb-5">
        <Input label="Tên khách hàng *" value={form.customerName} onChange={(e) => onChange("customerName", e.target.value)} />
        <Input label="Số điện thoại" value={form.customerPhone} onChange={(e) => onChange("customerPhone", e.target.value)} />
        <Input label="Địa chỉ giao hàng *" value={form.shippingAddress} onChange={(e) => onChange("shippingAddress", e.target.value)} className="col-span-2" />
        <Select
          label="Kho xuất *"
          value={form.warehouseId}
          onChange={(e) => onChange("warehouseId", e.target.value)}
          options={[{ value: "", label: "— Chọn kho —" }, ...warehouses.map((item) => ({ value: String(item.id), label: item.name }))]}
        />
        <Input label="Ngày đặt hàng *" type="date" value={form.orderDate} onChange={(e) => onChange("orderDate", e.target.value)} />
        <Input label="Ngày giao dự kiến" type="date" value={form.requiredDeliveryDate} onChange={(e) => onChange("requiredDeliveryDate", e.target.value)} />
        <Input label="Phí vận chuyển" type="number" value={form.shippingFee} onChange={(e) => onChange("shippingFee", e.target.value)} />
        <Input label="Ghi chú" value={form.note} onChange={(e) => onChange("note", e.target.value)} className="col-span-2" />
      </div>

      {!isEdit && (
        <>
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Dòng sản phẩm</h4>
          <div className="grid grid-cols-3 gap-4">
            <Select
              label="Sản phẩm *"
              value={form.productId}
              onChange={(e) => onChange("productId", e.target.value)}
              options={[{ value: "", label: "— Chọn sản phẩm —" }, ...products.map((item) => ({ value: String(item.id), label: `${item.sku} - ${item.productName}` }))]}
            />
            <Input label="Số lượng *" type="number" value={form.orderedQty} onChange={(e) => onChange("orderedQty", e.target.value)} />
            <Input label="Đơn giá *" type="number" value={form.unitPrice} onChange={(e) => onChange("unitPrice", e.target.value)} />
          </div>
        </>
      )}

      <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
        <Btn variant="secondary" onClick={onClose}>Hủy</Btn>
        <Btn onClick={onSubmit} disabled={saving}>{saving ? "Đang xử lý..." : isEdit ? "Lưu thay đổi" : "Tạo SO"}</Btn>
      </div>
    </Modal>
  );
}
