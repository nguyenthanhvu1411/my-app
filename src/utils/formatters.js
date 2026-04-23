/**
 * Global Enterprise Formatters
 */

export const fmt = (n) => 
  new Intl.NumberFormat("vi-VN").format(n);

export const fmtCurrency = (n) => 
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(n);

export const fmtDate = (s) => 
  s ? new Date(s).toLocaleDateString("vi-VN") : "—";

export const fmtDateTime = (s) => 
  s ? new Date(s).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) : "—";

export const fmtRelativeTime = (s) => {
  if (!s) return "—";
  const date = new Date(s);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);
  
  if (diffInSeconds < 60) return "Vừa xong";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} phút trước`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} giờ trước`;
  return fmtDate(s);
};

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
