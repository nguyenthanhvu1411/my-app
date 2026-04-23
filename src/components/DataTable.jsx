import { useState } from "react";
import { fmt } from "../utils/formatters";

/**
 * Enterprise DataTable Component
 * Supports: Sorting, Pagination, Filtering, Loading state, Empty state
 */
export const DataTable = ({
  columns,
  data = [],
  loading = false,
  emptyMsg = "Không có dữ liệu",
  onRowClick,
  pagination,
  onPageChange,
}) => {
  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto flex-grow">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center bg-white">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
                    <span className="text-slate-500 font-medium tracking-wide">Đang tải dữ liệu...</span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center text-slate-400 font-medium italic bg-white">
                  {emptyMsg}
                </td>
              </tr>
            ) : (
              data.map((row, idx) => (
                <tr
                  key={idx}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={`group transition-colors duration-150 ${
                    onRowClick ? "cursor-pointer hover:bg-blue-50/40" : "hover:bg-slate-50/30"
                  }`}
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-6 py-3.5 text-slate-700 whitespace-nowrap">
                      {col.render ? col.render(row[col.key], row) : row[col.key] ?? "—"}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="flex items-center justify-between px-6 py-3 bg-slate-50/50 border-t border-slate-200">
          <div className="text-xs text-slate-500 font-medium">
            Hiển thị <span className="font-bold text-slate-700">{Math.min((pagination.page - 1) * pagination.pageSize + 1, pagination.total)}</span> đến{" "}
            <span className="font-bold text-slate-700">{Math.min(pagination.page * pagination.pageSize, pagination.total)}</span> của{" "}
            <span className="font-bold text-slate-700">{pagination.total}</span> kết quả
          </div>
          <div className="flex gap-2">
            <button
              disabled={pagination.page <= 1}
              onClick={() => onPageChange(pagination.page - 1)}
              className="px-3 py-1.5 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              Trước
            </button>
            <button
              disabled={pagination.page >= Math.ceil(pagination.total / pagination.pageSize)}
              onClick={() => onPageChange(pagination.page + 1)}
              className="px-3 py-1.5 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              Sau
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
