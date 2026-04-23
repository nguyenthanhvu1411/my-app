import React from "react";

/**
 * Enterprise Status Badge
 * Maps status strings to consistent enterprise colors
 */
export const StatusBadge = ({ status, customMap = {} }) => {
  const defaultMap = {
    // Inventory / General
    Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Inactive: "bg-slate-50 text-slate-500 border-slate-200",
    
    // Inbound
    Draft: "bg-slate-50 text-slate-600 border-slate-200",
    Receiving: "bg-blue-50 text-blue-700 border-blue-200",
    QC: "bg-amber-50 text-amber-700 border-amber-200",
    QC_Passed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    QC_Failed: "bg-red-50 text-red-700 border-red-200",
    PutAway: "bg-teal-50 text-teal-700 border-teal-200",
    Approved: "bg-indigo-50 text-indigo-700 border-indigo-200",
    Completed: "bg-emerald-100 text-emerald-800 border-emerald-300",
    
    // Outbound
    Confirmed: "bg-blue-50 text-blue-700 border-blue-200",
    Picking: "bg-amber-50 text-amber-700 border-amber-200",
    Picked: "bg-indigo-50 text-indigo-700 border-indigo-200",
    Shipped: "bg-purple-50 text-purple-700 border-purple-200",
    Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Cancelled: "bg-red-50 text-red-700 border-red-200",
    
    // Inventory Alerts
    LowStock: "bg-red-50 text-red-600 border-red-200",
    Expiring: "bg-amber-50 text-amber-600 border-amber-200",
  };

  const config = { ...defaultMap, ...customMap };
  const style = config[status] || "bg-slate-50 text-slate-500 border-slate-200";

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${style}`}>
      <span className="mr-1.5 h-1 w-1 rounded-full bg-current opacity-60"></span>
      {status.replace(/_/g, " ")}
    </span>
  );
};
