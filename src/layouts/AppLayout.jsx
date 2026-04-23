import React, { useState } from "react";
import { NavLink } from "react-router-dom";

const SIDEBAR_ITEMS = [
  { label: "Bảng điều khiển", path: "/", icon: "📊" },
  { label: "Dữ liệu hệ thống", type: "header" },
  { label: "Sản phẩm", path: "/products", icon: "📦" },
  { label: "Danh mục", path: "/categories", icon: "📂" },
  { label: "ĐƠN vị tính", path: "/uom", icon: "⚖️" },
  { label: "Nhà cung cấp", path: "/suppliers", icon: "🤝" },
  { label: "Kho hàng", path: "/warehouses", icon: "🏢" },
  { label: "Vận hành", type: "header" },
  { label: "Đơn mua hàng (PO)", path: "/purchase-orders", icon: "📝" },
  { label: "Nhập kho (GR)", path: "/inbound", icon: "📥" },
  { label: "Đơn bán hàng (SO)", path: "/sales-orders", icon: "📤" },
  { label: "Lệnh lấy hàng", path: "/operations/picking", icon: "📑" },
  { label: "Chuyển kho", path: "/operations/transfers", icon: "⇄" },
  { label: "Tồn kho", type: "header" },
  { label: "Số dư tồn kho", path: "/inventory", icon: "⚖️" },
  { label: "Kiểm kê kho", path: "/operations/cycle-count", icon: "🔍" },
  { label: "Quản trị", type: "header" },
  { label: "Lịch sử giao dịch", path: "/transactions", icon: "📜" },
  { label: "Người dùng", path: "/users", icon: "👥" },
  { label: "Báo cáo", path: "/reports", icon: "📈" },
];

export const AppLayout = ({ children, onLogout }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Sidebar */}
      <aside className={`bg-slate-900 text-slate-300 transition-all duration-300 flex flex-col ${isSidebarOpen ? "w-64" : "w-20"}`}>
        <div className="h-16 flex items-center px-6 border-b border-slate-800 shrink-0">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl mr-3 shadow-lg shadow-blue-900/20">W</div>
          {isSidebarOpen && <span className="text-white font-black tracking-tight text-lg">WMS <span className="text-blue-500 font-medium">CORE</span></span>}
        </div>

        <nav className="flex-1 overflow-y-auto py-6 scrollbar-thin scrollbar-thumb-slate-700">
          {SIDEBAR_ITEMS.map((item, idx) => {
            if (item.type === "header") {
              return isSidebarOpen ? (
                <div key={idx} className="px-6 py-2 mt-4 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                  {item.label}
                </div>
              ) : (
                <div key={idx} className="border-t border-slate-800 my-4"></div>
              );
            }

            return (
              <NavLink
                key={idx}
                to={item.path}
                className={({ isActive }) => `
                  w-full flex items-center px-6 py-3 transition-colors
                  ${isActive 
                    ? "bg-blue-600 text-white border-r-4 border-blue-400" 
                    : "hover:bg-slate-800 hover:text-white"}
                `}
              >
                <span className={`text-lg ${isSidebarOpen ? "mr-4" : "mx-auto"}`}>{item.icon}</span>
                {isSidebarOpen && <span className="text-sm font-semibold">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 focus-within:ring-2 focus-within:ring-blue-500">
           <button 
             onClick={() => setSidebarOpen(!isSidebarOpen)}
             className="w-full flex items-center justify-center p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 transition-all"
             title={isSidebarOpen ? "Thu gọn sidebar" : "Mở rộng sidebar"}
            >
             {isSidebarOpen ? "◀" : "▶"}
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 shadow-sm z-10">
          <div className="flex items-center gap-4">
             <h2 className="text-slate-500 font-medium text-sm">Enterprise Logistics</h2>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-sm font-bold text-slate-800 uppercase tracking-tight">Quản trị viên</span>
              <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">Full Access</span>
            </div>
            
            <div className="h-10 w-[1px] bg-slate-200"></div>

            <button 
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 rounded-xl font-bold text-xs hover:bg-rose-100 transition-all border border-rose-100 shadow-sm"
            >
              <span>🚪</span>
              <span>ĐĂNG XUẤT</span>
            </button>

            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/30">
              AD
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 scrollbar-thin scrollbar-thumb-slate-200">
          <div className="max-w-[1600px] mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};
