import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Badge, PageHeader, Btn, Input, Select, Table, Modal, Pagination, fmt, fmtCurrency, fmtDateTime } from "../components/ui";
import masterDataApi from "../api/masterDataApi";
import inventoryApi from "../api/inventoryApi";
import reportsApi from "../api/reportsApi";
import { userApi } from "../api/userApi";
import { TRANS_TYPE } from "../constants";

// ─── Transactions Page ─────────────────────────────────────────────────────────
export function TransactionsPage() {
    const [page, setPage] = useState(1);
    const [filterType, setFilterType] = useState("");
    const [search, setSearch] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [transactions, setTransactions] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const pageSize = 20;

    const loadTransactions = async () => {
        setLoading(true);
        try {
            const res = await inventoryApi.getTransactions({
                page,
                pageSize,
                search: search || undefined,
                transactionType: filterType || undefined,
                dateFrom: dateFrom || undefined,
                dateTo: dateTo || undefined,
            });
            setTransactions(res?.data?.items || []);
            setTotal(res?.data?.totalCount || 0);
        } catch (error) {
            toast.error(error.message || "Không tải được lịch sử giao dịch");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTransactions();
    }, [page, filterType, dateFrom, dateTo]);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            setPage(1);
            loadTransactions();
        }, 400);
        return () => clearTimeout(timer);
    }, [search]);

    return (
        <div>
            <PageHeader
                title="Lịch sử giao dịch kho"
                subtitle={loading ? "Đang tải dữ liệu..." : `Có ${fmt(total)} giao dịch được tìm thấy`}
            />

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                <div className="px-4 py-3 border-b border-slate-100 flex gap-3 flex-wrap">
                    <Input
                        placeholder="Tìm theo SKU, tên sản phẩm hoặc ghi chú..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="flex-1 min-w-[160px]"
                    />
                    <Select
                        value={filterType}
                        onChange={e => { setFilterType(e.target.value); setPage(1); }}
                        options={[
                            { value: "", label: "Tất cả các loại" },
                            ...Object.entries(TRANS_TYPE).map(([k, v]) => ({ value: k, label: v.label }))
                        ]}
                        className="w-44"
                    />
                    <Input
                        label="Từ ngày"
                        type="date"
                        value={dateFrom}
                        onChange={e => { setDateFrom(e.target.value); setPage(1); }}
                        className="w-44"
                    />
                    <Input
                        label="Đến ngày"
                        type="date"
                        value={dateTo}
                        onChange={e => { setDateTo(e.target.value); setPage(1); }}
                        className="w-44"
                    />
                </div>
                <Table
                    emptyMsg={loading ? "Đang tải..." : "Không có lịch sử giao dịch phù hợp"}
                    columns={[
                        { key: "transactionType", label: "Loại GD", render: v => <Badge color={TRANS_TYPE[v]?.color}>{TRANS_TYPE[v]?.label || v}</Badge> },
                        { key: "productName", label: "Sản phẩm" },
                        { key: "location", label: "Vị trí", render: v => v || "—" },
                        { key: "lotNumber", label: "Số lô", render: v => v || "—" },
                        {
                            key: "quantity", label: "Số lượng", render: v => (
                                <span className={`font-semibold ${v > 0 ? "text-emerald-600" : "text-red-600"}`}>
                                    {v > 0 ? "+" : ""}{fmt(v)}
                                </span>
                            )
                        },
                        { key: "unitCost", label: "Đơn giá", render: v => fmtCurrency(v) },
                        { key: "referenceType", label: "Chứng từ", render: v => v || "—" },
                        { key: "refNumber", label: "Số CT", render: v => v || "—" },
                        { key: "transactionDate", label: "Thời gian", render: v => fmtDateTime(v) },
                    ]}
                    data={transactions}
                />
                <Pagination page={page} total={total} pageSize={pageSize} onChange={setPage} />
            </div>
        </div>
    );
}

// ─── Reports Page ──────────────────────────────────────────────────────────────
export function ReportsPage() {
    const [tab, setTab] = useState("low-stock");
    const [lowStock, setLowStock] = useState([]);
    const [expiry, setExpiry] = useState([]);
    const [stockByWh, setStockByWh] = useState([]);
    const [topMoving, setTopMoving] = useState([]);
    const [invValue, setInvValue] = useState([]);
    const [loading, setLoading] = useState(false);
    const [warehouses, setWarehouses] = useState([]);
    const [warehouseId, setWarehouseId] = useState("");
    const [dateFrom, setDateFrom] = useState(() => {
        const d = new Date();
        d.setMonth(d.getMonth() - 1);
        return d.toISOString().split("T")[0];
    });
    const [dateTo, setDateTo] = useState(() => new Date().toISOString().split("T")[0]);

    useEffect(() => {
        masterDataApi.getWarehouses()
            .then(res => setWarehouses(res?.data || []))
            .catch(() => {});
    }, []);

    const loadTab = async (currentTab) => {
        setLoading(true);
        try {
            if (currentTab === "low-stock") {
                const res = await reportsApi.lowStock(warehouseId || undefined);
                setLowStock(res?.data || []);
            } else if (currentTab === "expiry") {
                const res = await reportsApi.expirySoon(30);
                setExpiry(res?.data || []);
            } else if (currentTab === "stock-by-wh") {
                const res = await reportsApi.stockByWarehouse();
                setStockByWh(res?.data || []);
            } else if (currentTab === "top-moving") {
                const res = await reportsApi.topMoving(dateFrom, dateTo, 20);
                setTopMoving(res?.data || []);
            } else if (currentTab === "inv-value") {
                const res = await reportsApi.inventoryValue(warehouseId || undefined);
                setInvValue(res?.data || []);
            }
        } catch (error) {
            toast.error(error.message || "Không tải được báo cáo");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTab(tab);
    }, [tab, warehouseId]);

    const TABS = [
        { k: "low-stock", l: "Tồn kho thấp" },
        { k: "expiry", l: "Sắp hết hạn" },
        { k: "stock-by-wh", l: "Tồn theo kho" },
        { k: "top-moving", l: "Sản phẩm chạy nhất" },
        { k: "inv-value", l: "Giá trị tồn kho" },
    ];

    return (
        <div>
            <PageHeader title="Báo cáo & Phân tích" subtitle="Tổng hợp và phân tích dữ liệu kho hàng thời gian thực" />

            {/* Tab bar */}
            <div className="flex gap-1 mb-5 flex-wrap">
                {TABS.map(t => (
                    <button
                        key={t.k}
                        onClick={() => setTab(t.k)}
                        className={`px-4 py-2 text-sm font-bold rounded-xl transition-all ${tab === t.k ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`}
                    >
                        {t.l}
                    </button>
                ))}
            </div>

            {/* Filters */}
            <div className="flex gap-3 mb-4 flex-wrap bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                <Select
                    label="Chọn kho hàng"
                    value={warehouseId}
                    onChange={e => setWarehouseId(e.target.value)}
                    options={[{ value: "", label: "Tất cả kho" }, ...warehouses.map(w => ({ value: String(w.id), label: w.name }))]}
                    className="w-56"
                />
                {tab === "top-moving" && (
                    <>
                        <Input label="Từ ngày" type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-44" />
                        <Input label="Đến ngày" type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-44" />
                        <div className="flex items-end">
                            <Btn onClick={() => loadTab(tab)}>Lọc báo cáo</Btn>
                        </div>
                    </>
                )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                {/* Low Stock */}
                {tab === "low-stock" && (
                    <Table
                        emptyMsg={loading ? "Đang tải dữ liệu..." : "Chúc mừng! Không có sản phẩm nào tồn thấp"}
                        columns={[
                            { key: "sku", label: "SKU", render: v => <span className="font-mono font-bold text-blue-700">{v}</span> },
                            { key: "productName", label: "Tên sản phẩm", render: v => <span className="font-medium">{v}</span> },
                            { key: "categoryName", label: "Danh mục", render: v => v || "—" },
                            { key: "warehouseName", label: "Kho hàng" },
                            { key: "totalOnHand", label: "Tồn kho", render: v => <span className="text-red-600 font-black">{fmt(v)}</span> },
                            { key: "minStockQty", label: "Định mức min", render: v => fmt(v) },
                            { key: "shortage", label: "Cần nhập", render: v => <span className="text-red-600 font-black">{fmt(v)}</span> },
                            { key: "uomCode", label: "ĐVT" },
                        ]}
                        data={lowStock}
                    />
                )}

                {/* Expiry */}
                {tab === "expiry" && (
                    <Table
                        emptyMsg={loading ? "Đang tải dữ liệu..." : "Không có lô hàng nào sắp hết hạn"}
                        columns={[
                            { key: "sku", label: "SKU", render: v => <span className="font-mono font-bold text-blue-700">{v}</span> },
                            { key: "productName", label: "Sản phẩm" },
                            { key: "locationCode", label: "Vị trí", render: v => <span className="badge-location px-2 py-1 bg-slate-100 rounded text-xs">{v}</span> },
                            { key: "lotNumber", label: "Số lô", render: v => v || "—" },
                            { key: "expiryDate", label: "Ngày hết hạn", render: v => <span className="font-medium">{v ? new Date(v).toLocaleDateString("vi-VN") : "—"}</span> },
                            { key: "daysUntilExpiry", label: "Còn lại (ngày)", render: v => <span className={`font-black ${v <= 7 ? "text-red-600" : "text-amber-600"}`}>{fmt(v)}</span> },
                            { key: "qtyOnHand", label: "Số lượng tồn", render: v => fmt(v) },
                        ]}
                        data={expiry}
                    />
                )}

                {/* Stock by warehouse */}
                {tab === "stock-by-wh" && (
                    <Table
                        emptyMsg={loading ? "Đang tải dữ liệu..." : "Không có dữ liệu tổng hợp"}
                        columns={[
                            { key: "warehouseName", label: "Tên kho hàng", render: v => <span className="font-bold text-slate-800">{v}</span> },
                            { key: "warehouseCode", label: "Mã kho", render: v => <span className="font-mono">{v}</span> },
                            { key: "totalSkus", label: "Số mặt hàng", render: v => fmt(v) },
                            { key: "totalQty", label: "Tổng số lượng", render: v => <span className="font-black">{fmt(v)}</span> },
                            { key: "totalValue", label: "Giá trị tồn (VND)", render: v => <span className="text-emerald-700 font-bold">{fmtCurrency(v)}</span> },
                            { key: "lowStockCount", label: "Sản phẩm tồn thấp", render: v => <span className="text-red-600 font-bold">{fmt(v)}</span> },
                        ]}
                        data={stockByWh}
                    />
                )}

                {/* Top Moving */}
                {tab === "top-moving" && (
                    <Table
                        emptyMsg={loading ? "Đang tải dữ liệu..." : "Không có dữ liệu giao dịch trong kỳ"}
                        columns={[
                            { key: "rank", label: "Hạng", render: (v, row) => <span className="font-black text-slate-400">#{(topMoving.indexOf(row) + 1).toString().padStart(2, '0')}</span> },
                            { key: "sku", label: "SKU", render: v => <span className="font-mono font-bold text-blue-700">{v}</span> },
                            { key: "productName", label: "Sản phẩm", render: v => <span className="font-medium">{v}</span> },
                            { key: "inboundQty", label: "Tổng nhập", render: v => <span className="text-emerald-600 font-bold">+{fmt(v)}</span> },
                            { key: "outboundQty", label: "Tổng xuất", render: v => <span className="text-red-600 font-bold">-{fmt(v)}</span> },
                            { key: "totalMovement", label: "Tổng luân chuyển", render: v => <span className="font-black text-slate-800">{fmt(v)}</span> },
                        ]}
                        data={topMoving}
                    />
                )}

                {/* Inventory Value */}
                {tab === "inv-value" && (
                    <Table
                        emptyMsg={loading ? "Đang tải..." : "Không có dữ liệu"}
                        columns={[
                            { key: "sku", label: "SKU" },
                            { key: "productName", label: "Sản phẩm" },
                            { key: "categoryName", label: "Danh mục", render: v => v || "—" },
                            { key: "warehouseName", label: "Kho", render: v => v || "—" },
                            { key: "qtyOnHand", label: "Tồn kho", render: v => fmt(v) },
                            { key: "avgCost", label: "Giá bình quân", render: v => fmtCurrency(v) },
                            { key: "totalValue", label: "Giá trị tồn", render: v => <span className="font-semibold text-emerald-700">{fmtCurrency(v)}</span> },
                        ]}
                        data={invValue}
                    />
                )}
            </div>
        </div>
    );
}


// ─── Users Page ────────────────────────────────────────────────────────────────
const ROLE_LABELS = {
    1: { l: "Quản trị viên", c: "red" },
    2: { l: "Quản lý kho", c: "purple" },
    3: { l: "Nhân viên", c: "blue" },
    4: { l: "Bán hàng", c: "green" },
    5: { l: "Mua hàng", c: "amber" }
};

const DEFAULT_USER_FORM = {
    username: "",
    email: "",
    fullName: "",
    role: "3",
    warehouseId: "",
    password: "",
    confirmPassword: "",
};

export function UsersPage() {
    const [showModal, setShowModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [users, setUsers] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [selected, setSelected] = useState(null);
    const [form, setForm] = useState(DEFAULT_USER_FORM);

    const loadData = async () => {
        setLoading(true);
        try {
            const [userRes, warehouseRes] = await Promise.all([
                userApi.getAll(),
                masterDataApi.getWarehouses(),
            ]);
            setUsers(userRes?.data || []);
            setWarehouses(warehouseRes?.data || []);
        } catch (error) {
            toast.error(error.message || "Không tải được dữ liệu người dùng");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleFormChange = (field, value) => {
        setForm(prev => ({ ...prev, [field]: value }));
    };

    const openCreate = () => {
        setForm(DEFAULT_USER_FORM);
        setShowModal(true);
    };

    const openEdit = (user) => {
        setSelected(user);
        setForm({
            username: user.username,
            email: user.email,
            fullName: user.fullName,
            role: String(user.role),
            warehouseId: user.warehouseId ? String(user.warehouseId) : "",
            password: "",
            confirmPassword: "",
        });
        setShowEditModal(true);
    };

    const handleCreate = async () => {
        if (!form.username.trim() || !form.email.trim() || !form.fullName.trim()) {
            toast.error("Vui lòng nhập đầy đủ thông tin bắt buộc");
            return;
        }
        if (!form.password) {
            toast.error("Vui lòng nhập mật khẩu");
            return;
        }
        if (form.password !== form.confirmPassword) {
            toast.error("Mật khẩu xác nhận không khớp");
            return;
        }
        setSaving(true);
        try {
            await userApi.create({
                username: form.username.trim(),
                email: form.email.trim(),
                fullName: form.fullName.trim(),
                role: Number(form.role),
                warehouseId: form.warehouseId ? Number(form.warehouseId) : null,
                password: form.password,
            });
            toast.success("Tạo tài khoản thành công");
            setShowModal(false);
            await loadData();
        } catch (error) {
            toast.error(error.message || "Tạo tài khoản thất bại");
        } finally {
            setSaving(false);
        }
    };

    const handleUpdate = async () => {
        if (!selected || !form.fullName.trim()) {
            toast.error("Vui lòng nhập họ tên");
            return;
        }
        if (form.password && form.password !== form.confirmPassword) {
            toast.error("Mật khẩu xác nhận không khớp");
            return;
        }
        setSaving(true);
        try {
            const payload = {
                fullName: form.fullName.trim(),
                email: form.email.trim(),
                role: Number(form.role),
                warehouseId: form.warehouseId ? Number(form.warehouseId) : null,
            };
            if (form.password) payload.password = form.password;
            await userApi.update(selected.id, payload);
            toast.success("Cập nhật tài khoản thành công");
            setShowEditModal(false);
            await loadData();
        } catch (error) {
            toast.error(error.message || "Cập nhật tài khoản thất bại");
        } finally {
            setSaving(false);
        }
    };

    const handleToggleLock = async (user) => {
        try {
            await userApi.update(user.id, { isActive: !user.isActive });
            toast.success(user.isActive ? "Đã khóa tài khoản" : "Đã mở khóa tài khoản");
            await loadData();
        } catch (error) {
            toast.error(error.message || "Thao tác thất bại");
        }
    };

    const UserFormFields = ({ isEdit = false }) => (
        <div className="grid grid-cols-2 gap-4">
            <Input
                label="Tên đăng nhập *"
                placeholder="Nhập tên đăng nhập"
                value={form.username}
                onChange={e => handleFormChange("username", e.target.value)}
                disabled={isEdit}
            />
            <Input
                label="Email *"
                type="email"
                placeholder="email@congty.com"
                value={form.email}
                onChange={e => handleFormChange("email", e.target.value)}
            />
            <Input
                label="Họ tên đầy đủ *"
                placeholder="Nguyễn Văn A"
                className="col-span-2"
                value={form.fullName}
                onChange={e => handleFormChange("fullName", e.target.value)}
            />
            <Select
                label="Vai trò hệ thống *"
                value={form.role}
                onChange={e => handleFormChange("role", e.target.value)}
                options={Object.entries(ROLE_LABELS).map(([k, v]) => ({ value: k, label: v.l }))}
            />
            <Select
                label="Kho hàng phụ trách"
                value={form.warehouseId}
                onChange={e => handleFormChange("warehouseId", e.target.value)}
                options={[{ value: "", label: "Tất cả kho" }, ...warehouses.map(w => ({ value: String(w.id), label: w.name }))]}
            />
            <Input
                label={isEdit ? "Mật khẩu mới (để trống nếu không đổi)" : "Mật khẩu *"}
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={e => handleFormChange("password", e.target.value)}
            />
            <Input
                label="Xác nhận mật khẩu"
                type="password"
                placeholder="••••••••"
                value={form.confirmPassword}
                onChange={e => handleFormChange("confirmPassword", e.target.value)}
            />
        </div>
    );

    return (
        <div>
            <PageHeader
                title="Quản trị người dùng"
                subtitle={loading ? "Đang tải dữ liệu..." : `Hiện có ${fmt(users.length)} tài khoản`}
                action={<Btn onClick={openCreate}>+ Thêm người dùng</Btn>}
            />

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow mb-6">
                <Table
                    emptyMsg={loading ? "Đang tải..." : "Không tìm thấy người dùng"}
                    columns={[
                        { key: "username", label: "Tài khoản", render: v => <span className="font-mono text-sm font-bold text-slate-700">{v}</span> },
                        { key: "fullName", label: "Họ và tên", render: v => <span className="font-medium">{v}</span> },
                        { key: "email", label: "Email" },
                        { key: "role", label: "Vai trò", render: v => <Badge color={ROLE_LABELS[v]?.c}>{ROLE_LABELS[v]?.l || v}</Badge> },
                        { key: "isActive", label: "Trạng thái", render: v => <Badge color={v ? "green" : "red"}>{v ? "Đang hoạt động" : "Đã khóa"}</Badge> },
                        { key: "lastLoginAt", label: "Đăng nhập cuối", render: v => v ? fmtDateTime(v) : "—" },
                        {
                            key: "id", label: "Thao tác", render: (_, row) => (
                                <div className="flex gap-1">
                                    <Btn variant="secondary" size="xs" onClick={() => openEdit(row)}>Sửa</Btn>
                                    {!row.isActive && (
                                        <Btn variant="success" size="xs" onClick={() => handleToggleLock(row)}>Mở khóa</Btn>
                                    )}
                                    {row.isActive && (
                                        <Btn variant="danger" size="xs" onClick={() => handleToggleLock(row)}>Khóa</Btn>
                                    )}
                                </div>
                            )
                        },
                    ]}
                    data={users}
                />
            </div>

            {/* RBAC Matrix */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden p-6">
                <h3 className="text-sm font-black text-slate-800 mb-4 uppercase tracking-wider">Ma trận phân quyền hệ thống (RBAC)</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-slate-100">
                                <th className="text-left px-3 py-3 text-slate-500 font-bold uppercase tracking-widest">Quyền hạn</th>
                                {["Quản trị", "Quản lý kho", "Nhân viên", "Kinh doanh", "Mua hàng"].map(r => (
                                    <th key={r} className="px-3 py-3 text-center text-slate-500 font-bold uppercase tracking-widest">{r}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {[
                                ["inventory.view", true, true, true, true, true],
                                ["inventory.adjust", true, true, false, false, false],
                                ["inbound.create", true, true, true, false, false],
                                ["inbound.approve", true, true, false, false, false],
                                ["outbound.create", true, true, true, false, false],
                                ["purchase_order.create", true, true, false, false, true],
                                ["product.manage", true, true, false, false, false],
                                ["user.manage", true, false, false, false, false],
                                ["report.view", true, true, "Hạn chế", "Hạn chế", "Hạn chế"],
                            ].map(([perm, ...roles]) => (
                                <tr key={perm} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-3 py-3 font-mono text-slate-600 font-medium">{perm}</td>
                                    {roles.map((v, i) => (
                                        <td key={i} className="px-3 py-3 text-center">
                                            {v === true ? <span className="text-emerald-600 font-black">✓</span> :
                                                v === false ? <span className="text-slate-300">✗</span> :
                                                    <Badge color="amber" small>{v}</Badge>}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create Modal */}
            {showModal && (
                <Modal title="Thêm tài khoản người dùng mới" onClose={() => setShowModal(false)}>
                    <UserFormFields />
                    <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
                        <Btn variant="secondary" onClick={() => setShowModal(false)}>Hủy bỏ</Btn>
                        <Btn onClick={handleCreate} disabled={saving}>{saving ? "Đang xử lý..." : "Xác nhận tạo"}</Btn>
                    </div>
                </Modal>
            )}

            {/* Edit Modal */}
            {showEditModal && (
                <Modal title={`Cập nhật tài khoản: ${selected?.username}`} onClose={() => setShowEditModal(false)}>
                    <UserFormFields isEdit />
                    <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
                        <Btn variant="secondary" onClick={() => setShowEditModal(false)}>Hủy bỏ</Btn>
                        <Btn onClick={handleUpdate} disabled={saving}>{saving ? "Đang lưu..." : "Lưu thay đổi"}</Btn>
                    </div>
                </Modal>
            )}
        </div>
    );
}

                       