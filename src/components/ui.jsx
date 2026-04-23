export const Badge = ({ color = "gray", children, small }) => {
  const colorMap = {
    gray: "bg-slate-100 text-slate-700 border-slate-200",
    blue: "bg-blue-50 text-blue-700 border-blue-200",
    green: "bg-emerald-50 text-emerald-700 border-emerald-200",
    red: "bg-red-50 text-red-700 border-red-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    teal: "bg-teal-50 text-teal-700 border-teal-200",
    purple: "bg-purple-50 text-purple-700 border-purple-200",
  };

  return (
    <span className={`inline-flex items-center font-semibold rounded-full border ${small ? "px-2 py-0.5 text-xs" : "px-2.5 py-0.5 text-xs tracking-wide"} ${colorMap[color] || colorMap.gray}`}>
      {children}
    </span>
  );
};

export const StatCard = ({ label, value, sub, color = "slate", icon }) => {
  const colorConfig = {
    slate: { bg: "from-slate-50 to-white border-slate-200", text: "text-slate-700", iconBg: "bg-slate-100 text-slate-600" },
    blue: { bg: "from-blue-50/50 to-white border-blue-100", text: "text-blue-700", iconBg: "bg-blue-100/50 text-blue-600" },
    green: { bg: "from-emerald-50/50 to-white border-emerald-100", text: "text-emerald-700", iconBg: "bg-emerald-100/50 text-emerald-600" },
    amber: { bg: "from-amber-50/50 to-white border-amber-100", text: "text-amber-700", iconBg: "bg-amber-100/50 text-amber-600" },
    red: { bg: "from-red-50/50 to-white border-red-100", text: "text-red-700", iconBg: "bg-red-100/50 text-red-600" },
    purple: { bg: "from-purple-50/50 to-white border-purple-100", text: "text-purple-700", iconBg: "bg-purple-100/50 text-purple-600" },
  };

  const theme = colorConfig[color] || colorConfig.slate;

  return (
    <div className={`rounded-2xl border bg-gradient-to-b ${theme.bg} p-5 shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1`}>
      <div className="flex items-start justify-between">
        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">{label}</p>
        {icon && <span className={`w-8 h-8 rounded-full flex items-center justify-center text-lg ${theme.iconBg} shadow-sm`}>{icon}</span>}
      </div>
      <p className={`text-3xl font-extrabold mt-3 tracking-tight ${theme.text}`}>{value}</p>
      {sub && <p className="text-xs text-slate-500 mt-1 font-medium">{sub}</p>}
    </div>
  );
};

export const PageHeader = ({ title, subtitle, action }) => (
  <div className="flex items-end justify-between mb-8 pb-4 border-b border-slate-200/60">
    <div>
      <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{title}</h1>
      {subtitle && <p className="text-sm text-slate-500 mt-1 font-medium">{subtitle}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
);

export const Btn = ({ children, onClick, variant = "primary", size = "sm", className = "", ...props }) => {
  const base = "inline-flex items-center justify-center gap-1.5 font-semibold rounded-lg transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-1";
  const sizes = { xs: "px-2.5 py-1.5 text-xs", sm: "px-3.5 py-2 text-sm shadow-sm", md: "px-5 py-2.5 text-sm shadow-sm" };
  const variants = {
    primary: "bg-slate-900 text-white hover:bg-slate-800 hover:shadow-md focus:ring-slate-900",
    secondary: "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 focus:ring-slate-200",
    danger: "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 focus:ring-red-200",
    success: "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 focus:ring-emerald-200",
    ghost: "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:ring-slate-200",
  };

  return (
    <button onClick={onClick} className={`${base} ${sizes[size]} ${variants[variant]} disabled:opacity-50 disabled:pointer-events-none ${className}`} {...props}>
      {children}
    </button>
  );
};

export const Input = ({ label, placeholder, value, onChange, type = "text", className = "", ...props }) => (
  <div className={className}>
    {label && <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">{label}</label>}
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      {...props}
      className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm hover:border-slate-300 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 bg-white/50 backdrop-blur-sm text-slate-800 placeholder-slate-400 transition-all duration-200 shadow-sm"
    />
  </div>
);

export const Select = ({ label, value, onChange, options, className = "" }) => (
  <div className={className}>
    {label && <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">{label}</label>}
    <select
      value={value}
      onChange={onChange}
      className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm hover:border-slate-300 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 bg-white/50 backdrop-blur-sm text-slate-800 transition-all duration-200 shadow-sm"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  </div>
);

export const Table = ({ columns, data, onRowClick, emptyMsg = "Không có dữ liệu" }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-sm">
      <thead>
        <tr className="bg-slate-50/80 border-b border-slate-200">
          {columns.map((c) => (
            <th key={c.key} className="text-left px-5 py-3.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">
              {c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {data.length === 0 ? (
          <tr>
            <td colSpan={columns.length} className="px-5 py-12 text-center text-slate-400 text-sm bg-white">
              {emptyMsg}
            </td>
          </tr>
        ) : (
          data.map((row, i) => (
            <tr
              key={i}
              onClick={() => onRowClick && onRowClick(row)}
              className={`bg-white transition-colors duration-150 ${onRowClick ? "cursor-pointer hover:bg-slate-50/80" : "hover:bg-slate-50/40"}`}
            >
              {columns.map((c) => (
                <td key={c.key} className="px-5 py-3 text-slate-700 whitespace-nowrap">
                  {c.render ? c.render(row[c.key], row) : row[c.key]}
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);

export const Modal = ({ title, onClose, children, size = "md" }) => {
  const sizes = { sm: "max-w-sm", md: "max-w-2xl", lg: "max-w-4xl" };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6" onClick={onClose}>
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${sizes[size]} max-h-[90vh] flex flex-col transform transition-all scale-100`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-800 tracking-tight">{title}</h2>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors focus:outline-none">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="overflow-y-auto flex-1 px-6 py-6 scrollbar-thin">{children}</div>
      </div>
    </div>
  );
};

export const Pagination = ({ page, total, pageSize, onChange }) => {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 bg-white rounded-b-xl">
      <span className="text-xs font-medium text-slate-500">
        Hiển thị <span className="font-bold text-slate-700">{Math.min((page - 1) * pageSize + 1, total)}-{Math.min(page * pageSize, total)}</span> / <span className="font-bold text-slate-700">{total}</span>
      </span>
      <div className="flex gap-1.5 shadow-sm rounded-lg">
        <Btn variant="secondary" size="xs" onClick={() => onChange(page - 1)} className={`!shadow-none !rounded-r-none ${page <= 1 ? "opacity-40 pointer-events-none" : ""}`}>
          ‹
        </Btn>
        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
          let p = i + 1;
          if (totalPages > 5 && page > 3) p = page - 2 + i;
          if (p > totalPages) return null;

          return (
            <Btn key={p} size="xs" variant={p === page ? "primary" : "secondary"} onClick={() => onChange(p)} className="!shadow-none !rounded-none border-x-0">
              {p}
            </Btn>
          );
        })}
        <Btn variant="secondary" size="xs" onClick={() => onChange(page + 1)} className={`!shadow-none !rounded-l-none border-l-0 ${page >= totalPages ? "opacity-40 pointer-events-none" : ""}`}>
          ›
        </Btn>
      </div>
    </div>
  );
};

export const fmt = (n) => new Intl.NumberFormat("vi-VN").format(n);
export const fmtCurrency = (n) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(n);
export const fmtDate = (s) => (s ? new Date(s).toLocaleDateString("vi-VN") : "—");
export const fmtDateTime = (s) => (s ? new Date(s).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) : "—");
export const fmtFullUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  
  const baseUrl = import.meta.env.VITE_API_BASE_URL || "https://localhost:7248/api";
  const origin = baseUrl.replace("/api", "");
  
  // Đảm bảo path bắt đầu bằng /
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  
  // Kết hợp và dọn dẹp dấu // thừa
  const url = `${origin}${cleanPath}`.replace(/([^:]\/)\/+/g, "$1");
  return url;
};
