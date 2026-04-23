import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Badge, Btn, Input, Modal, PageHeader, Select, Table, fmt } from "../components/ui";
import masterDataApi from "../api/masterDataApi";
import productApi from "../api/productApi";
import transferApi from "../api/transferApi";

const TX_STATUS_COLOR = {
  Pending: "gray",
  Approved: "blue",
  InProgress: "amber",
  Completed: "green",
  Cancelled: "red",
};

const DEFAULT_FORM = {
  warehouseId: "",
  fromLocationId: "",
  toLocationId: "",
  productId: "",
  lotNumber: "",
  qty: "",
};

const DEFAULT_EDIT_FORM = {
  toLocationId: "",
};

export function TransferPage() {
  const [transfers, setTransfers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [locations, setLocations] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [editForm, setEditForm] = useState(DEFAULT_EDIT_FORM);
  const [selectedTransfer, setSelectedTransfer] = useState(null);

  const getLocationsByWarehouse = useCallback(
    (warehouseId) => locations.filter((item) => String(item.warehouseId) === String(warehouseId)),
    [locations]
  );

  const createModalLocations = useMemo(
    () => getLocationsByWarehouse(form.warehouseId),
    [form.warehouseId, getLocationsByWarehouse]
  );

  const editModalLocations = useMemo(() => {
    if (!selectedTransfer) {
      return [];
    }

    const sourceLocation = locations.find((item) => item.id === selectedTransfer.fromLocationId);
    if (!sourceLocation) {
      return [];
    }

    return getLocationsByWarehouse(sourceLocation.warehouseId);
  }, [selectedTransfer, locations, getLocationsByWarehouse]);

  const loadLookups = async () => {
    try {
      const [warehouseRes, productRes] = await Promise.all([
        masterDataApi.getWarehouses(),
        productApi.getAll({ page: 1, pageSize: 200 }),
      ]);

      const warehouseItems = warehouseRes?.data || [];
      const productItems = productRes?.data?.items || [];
      setWarehouses(warehouseItems);
      setProducts(productItems);

      const locationResponses = await Promise.all(
        warehouseItems.map((warehouse) => masterDataApi.getWarehouseLocations(warehouse.id))
      );
      const allLocations = locationResponses.flatMap((response) => response?.data || []);
      setLocations(allLocations);
    } catch (error) {
      toast.error(error.message || "Khong tai duoc du lieu danh muc");
    }
  };

  const loadTransfers = async () => {
    setLoading(true);
    try {
      const res = await transferApi.getAll({ page: 1, pageSize: 100 });
      setTransfers(res?.data?.items || []);
    } catch (error) {
      toast.error(error.message || "Khong tai duoc danh sach chuyen kho");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadLookups();
    loadTransfers();
  }, []);

  const handleChange = (key, value) => {
    if (key === "warehouseId") {
      setForm((prev) => ({
        ...prev,
        warehouseId: value,
        fromLocationId: "",
        toLocationId: "",
      }));
      return;
    }

    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleCreate = async () => {
    if (!form.warehouseId || !form.fromLocationId || !form.toLocationId || !form.productId || !form.qty) {
      toast.error("Vui long nhap day du thong tin bat buoc");
      return;
    }

    if (form.fromLocationId === form.toLocationId) {
      toast.error("Vi tri nguon va vi tri dich phai khac nhau");
      return;
    }

    setSaving(true);
    try {
      await transferApi.create({
        warehouseId: Number(form.warehouseId),
        fromLocationId: Number(form.fromLocationId),
        toLocationId: Number(form.toLocationId),
        productId: Number(form.productId),
        lotNumber: form.lotNumber || null,
        qty: Number(form.qty),
      });

      toast.success("Tao chuyen kho thanh cong");
      setShowCreateModal(false);
      setForm(DEFAULT_FORM);
      await loadTransfers();
    } catch (error) {
      toast.error(error.message || "Tao chuyen kho that bai");
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (row) => {
    setSelectedTransfer(row);
    setEditForm({ toLocationId: String(row.toLocationId) });
    setShowEditModal(true);
  };

  const handleUpdate = async () => {
    if (!selectedTransfer) {
      return;
    }

    if (!editForm.toLocationId) {
      toast.error("Vui long chon vi tri dich");
      return;
    }

    if (String(selectedTransfer.fromLocationId) === editForm.toLocationId) {
      toast.error("Vi tri dich phai khac vi tri nguon");
      return;
    }

    setSaving(true);
    try {
      await transferApi.update(selectedTransfer.id, {
        toLocationId: Number(editForm.toLocationId),
        note: null,
      });

      toast.success("Cap nhat chuyen kho thanh cong");
      setShowEditModal(false);
      setSelectedTransfer(null);
      setEditForm(DEFAULT_EDIT_FORM);
      await loadTransfers();
    } catch (error) {
      toast.error(error.message || "Cap nhat chuyen kho that bai");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Ban co chac chan muon xoa phieu chuyen kho nay?")) {
      return;
    }

    setSaving(true);
    try {
      await transferApi.delete(id);
      toast.success("Xoa chuyen kho thanh cong");
      await loadTransfers();
    } catch (error) {
      toast.error(error.message || "Xoa chuyen kho that bai");
    } finally {
      setSaving(false);
    }
  };

  const handleAction = async (type, id) => {
    setSaving(true);
    try {
      if (type === "approve") {
        await transferApi.approve(id);
      }
      if (type === "start") {
        await transferApi.start(id);
      }
      if (type === "confirm") {
        await transferApi.confirmTransfer(id);
      }
      if (type === "cancel") {
        const reason = window.prompt("Nhap ly do huy:");
        if (!reason) {
          setSaving(false);
          return;
        }
        await transferApi.cancel(id, reason);
      }

      toast.success("Cap nhat trang thai thanh cong");
      await loadTransfers();
    } catch (error) {
      toast.error(error.message || "Thao tac that bai");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Chuyen kho (Transfer)"
        subtitle={`${fmt(transfers.length)} phieu chuyen kho`}
        action={<Btn onClick={() => setShowCreateModal(true)}>+ Tao chuyen kho</Btn>}
      />

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <Table
          data={transfers}
          emptyMsg={loading ? "Dang tai du lieu..." : "Khong co phieu chuyen kho"}
          columns={[
            { key: "transferNumber", label: "Ma phieu" },
            { key: "fromLocationCode", label: "Tu vi tri" },
            { key: "toLocationCode", label: "Den vi tri" },
            { key: "productName", label: "San pham" },
            { key: "qty", label: "So luong" },
            {
              key: "status",
              label: "Trang thai",
              render: (value) => <Badge color={TX_STATUS_COLOR[value] || "gray"}>{value}</Badge>,
            },
            {
              key: "id",
              label: "Hanh dong",
              render: (_, row) => (
                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  {row.status === "Pending" && (
                    <>
                      <Btn size="xs" variant="secondary" onClick={() => openEditModal(row)}>
                        Sua
                      </Btn>
                      <Btn size="xs" variant="danger" onClick={() => handleDelete(row.id)}>
                        Xoa
                      </Btn>
                      <Btn size="xs" onClick={() => handleAction("approve", row.id)}>
                        Duyet
                      </Btn>
                      <Btn size="xs" variant="danger" onClick={() => handleAction("cancel", row.id)}>
                        Huy
                      </Btn>
                    </>
                  )}

                  {row.status === "Approved" && (
                    <Btn size="xs" onClick={() => handleAction("start", row.id)}>
                      Bat dau
                    </Btn>
                  )}

                  {row.status === "InProgress" && (
                    <Btn size="xs" variant="success" onClick={() => handleAction("confirm", row.id)}>
                      Xac nhan
                    </Btn>
                  )}
                </div>
              ),
            },
          ]}
        />
      </div>

      {showCreateModal && (
        <Modal title="Tao chuyen kho" onClose={() => setShowCreateModal(false)}>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Kho *"
              value={form.warehouseId}
              onChange={(e) => handleChange("warehouseId", e.target.value)}
              options={[
                { value: "", label: "-- Chon kho --" },
                ...warehouses.map((warehouse) => ({
                  value: String(warehouse.id),
                  label: `${warehouse.code} - ${warehouse.name}`,
                })),
              ]}
            />

            <Select
              label="San pham *"
              value={form.productId}
              onChange={(e) => handleChange("productId", e.target.value)}
              options={[
                { value: "", label: "-- Chon san pham --" },
                ...products.map((product) => ({
                  value: String(product.id),
                  label: `${product.sku} - ${product.productName}`,
                })),
              ]}
            />

            <Select
              label="Tu vi tri *"
              value={form.fromLocationId}
              onChange={(e) => handleChange("fromLocationId", e.target.value)}
              options={[
                { value: "", label: "-- Chon vi tri nguon --" },
                ...createModalLocations.map((location) => ({
                  value: String(location.id),
                  label: location.locationCode,
                })),
              ]}
            />

            <Select
              label="Den vi tri *"
              value={form.toLocationId}
              onChange={(e) => handleChange("toLocationId", e.target.value)}
              options={[
                { value: "", label: "-- Chon vi tri dich --" },
                ...createModalLocations.map((location) => ({
                  value: String(location.id),
                  label: location.locationCode,
                })),
              ]}
            />

            <Input
              label="Lo hang"
              value={form.lotNumber}
              onChange={(e) => handleChange("lotNumber", e.target.value)}
            />

            <Input
              label="So luong *"
              type="number"
              value={form.qty}
              onChange={(e) => handleChange("qty", e.target.value)}
            />
          </div>

          <div className="flex justify-end mt-4 gap-2">
            <Btn variant="secondary" onClick={() => setShowCreateModal(false)}>
              Huy
            </Btn>
            <Btn onClick={handleCreate} disabled={saving}>
              {saving ? "Dang tao..." : "Tao"}
            </Btn>
          </div>
        </Modal>
      )}

      {showEditModal && selectedTransfer && (
        <Modal title={`Cap nhat chuyen kho: ${selectedTransfer.transferNumber}`} onClose={() => setShowEditModal(false)}>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Tu vi tri" value={selectedTransfer.fromLocationCode} disabled />
            <Select
              label="Den vi tri moi *"
              value={editForm.toLocationId}
              onChange={(e) => setEditForm((prev) => ({ ...prev, toLocationId: e.target.value }))}
              options={[
                { value: "", label: "-- Chon vi tri dich --" },
                ...editModalLocations.map((location) => ({
                  value: String(location.id),
                  label: location.locationCode,
                })),
              ]}
            />
          </div>

          <div className="flex justify-end mt-4 gap-2">
            <Btn variant="secondary" onClick={() => setShowEditModal(false)}>
              Huy
            </Btn>
            <Btn onClick={handleUpdate} disabled={saving}>
              {saving ? "Dang cap nhat..." : "Luu thay doi"}
            </Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

