import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DataTable } from "../../components/DataTable";
import { StatusBadge } from "../../components/StatusBadge";
import outboundApi from "../../api/outboundApi";
import { fmt, fmtDate } from "../../utils/formatters";
import toast from "react-hot-toast";

export default function PickingExecution({ pickingId }) {
  const queryClient = useQueryClient();

  // Queries
  const { data: picking, isLoading: pickingLoading } = useQuery({
    queryKey: ["outbound", "picking", pickingId],
    queryFn: () => outboundApi.getById(pickingId),
    enabled: !!pickingId,
  });

  const { data: lines, isLoading: linesLoading } = useQuery({
    queryKey: ["outbound", "picking", pickingId, "lines"],
    queryFn: () => outboundApi.getLines(pickingId),
    enabled: !!pickingId,
  });

  // Mutations
  const confirmMutation = useMutation({
    mutationFn: (payload) => outboundApi.confirmPick(pickingId, payload),
    onSuccess: () => {
      toast.success("Pick confirmed successfully");
      queryClient.invalidateQueries({ queryKey: ["outbound", "picking", pickingId] });
    },
    onError: (err) => toast.error(err.message),
  });

  if (!pickingId) return <div className="p-20 text-center font-bold text-slate-400">Select a Picking Order to begin.</div>;

  const columns = [
    {
      key: "productSKU",
      label: "SKU",
      render: (v) => <span className="font-mono font-bold text-slate-700">{v}</span>,
    },
    {
      key: "productName",
      label: "Product",
      render: (v) => <div className="text-sm font-medium line-clamp-1">{v}</div>,
    },
    {
      key: "locationCode",
      label: "Pick Location",
      render: (v) => <span className="px-2 py-1 bg-blue-50 text-blue-700 border border-blue-100 rounded font-bold text-xs">{v}</span>,
    },
    {
      key: "lotNumber",
      label: "Lot Number",
      render: (v) => <span className="font-mono text-xs text-slate-500">{v || "—"}</span>,
    },
    {
      key: "expiryDate",
      label: "Expiry (FEFO)",
      render: (v) => {
        const isExpired = new Date(v) < new Date();
        return (
          <span className={`text-xs font-bold ${isExpired ? "text-red-600" : "text-amber-600"}`}>
            {fmtDate(v)}
          </span>
        );
      },
    },
    {
      key: "pickQty",
      label: "Required Qty",
      render: (v) => <span className="text-sm font-bold text-slate-900">{fmt(v)}</span>,
    },
    {
      key: "actualQty",
      label: "Scanned Qty",
      render: (v, row) => (
        <input 
          type="number"
          defaultValue={v || row.pickQty}
          className="w-20 px-2 py-1 border border-slate-200 rounded focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none font-bold text-sm"
        />
      ),
    },
    {
      key: "status",
      label: "Check",
      render: (_, row) => (
        row.actualQty >= row.pickQty 
          ? <span className="text-emerald-500">✓</span> 
          : <span className="text-slate-300">○</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Picking Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 text-6xl font-black">FEFO</div>
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-black tracking-tight">{picking?.data?.pickingNumber || "PICK-00XXX"}</h1>
              <StatusBadge status={picking?.data?.status || "Draft"} />
            </div>
            <div className="flex gap-6 mt-4">
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Order Source</span>
                <span className="font-bold">{picking?.data?.soNumber || "—"}</span>
              </div>
              <div className="flex flex-col">
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Warehouse</span>
                 <span className="font-bold">{picking?.data?.warehouseName || "—"}</span>
              </div>
              <div className="flex flex-col">
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Assigned To</span>
                 <span className="font-bold">{picking?.data?.assignedUserName || "Unassigned"}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
             <button 
               onClick={() => confirmMutation.mutate({})} // Payload normally contains scanned lines
               disabled={picking?.data?.status === "Picked" || confirmMutation.isPending}
               className="bg-emerald-500 hover:bg-emerald-600 text-white font-black px-8 py-3 rounded-xl shadow-lg shadow-emerald-500/20 active:scale-95 transition-all text-sm uppercase tracking-wider"
             >
               {confirmMutation.isPending ? "Confirming..." : "Confirm All Line Picks"}
             </button>
             <p className="text-[10px] text-slate-400 mt-3 font-bold uppercase tracking-widest">Confirmation updates inventory balances (QtyOnHand - ActualQty)</p>
          </div>
        </div>
      </div>

      {/* Picking Lines */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-2">
           <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Picking List (Auto-allocated via FEFO)</h3>
           <span className="text-xs text-slate-500 font-medium">System selects earliest expiry dates first to minimize spoilage.</span>
        </div>
        <DataTable 
          columns={columns}
          data={lines?.data || []}
          loading={linesLoading}
          emptyMsg="No items to pick for this order."
        />
      </div>

      {/* Instructions */}
      <div className="grid grid-cols-3 gap-4">
         {[
           { step: "01", title: "Verify Zone", desc: "Ensure you are in the correct Aisle/Rack zone before scanning." },
           { step: "02", title: "Scan Barcode", desc: "Verify SKU and Lot Number match the allocated picking line." },
           { step: "03", title: "Input Qty", desc: "Confirm the actual weight/count picked before moving to next." },
         ].map((item, i) => (
           <div key={i} className="flex gap-4 items-start p-4 bg-white rounded-xl border border-slate-200">
             <span className="text-2xl font-black text-slate-200 italic">{item.step}</span>
             <div>
               <p className="text-sm font-bold text-slate-800">{item.title}</p>
               <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
             </div>
           </div>
         ))}
      </div>
    </div>
  );
}
