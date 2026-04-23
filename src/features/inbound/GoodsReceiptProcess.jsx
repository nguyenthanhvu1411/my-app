import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DataTable } from "../../components/DataTable";
import { StatusBadge } from "../../components/StatusBadge";
import inboundApi from "../../api/inboundApi";
import masterDataApi from "../../api/masterDataApi";
import { fmt, fmtDate } from "../../utils/formatters";
import toast from "react-hot-toast";

export default function GoodsReceiptProcess({ receiptId }) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("receiving"); // receiving | putaway | qc

  // Queries
  const { data: receipt, isLoading: receiptLoading } = useQuery({
    queryKey: ["inbound", "receipt", receiptId],
    queryFn: () => inboundApi.getById(receiptId),
    enabled: !!receiptId,
  });

  const { data: lines, isLoading: linesLoading } = useQuery({
    queryKey: ["inbound", "receipt", receiptId, "lines"],
    queryFn: () => inboundApi.getLines(receiptId),
    enabled: !!receiptId,
  });

  const { data: locations } = useQuery({
    queryKey: ["master", "locations", receipt?.data?.warehouseId],
    queryFn: () => masterDataApi.getWarehouseLocations(receipt?.data?.warehouseId),
    enabled: !!receipt?.data?.warehouseId,
  });

  // Mutations
  const updateLineMutation = useMutation({
    mutationFn: (payload) => inboundApi.updateLine(payload.lineId, payload),
    onSuccess: () => {
      toast.success("Line updated");
      queryClient.invalidateQueries({ queryKey: ["inbound", "receipt", receiptId, "lines"] });
    },
  });

  if (!receiptId) return <div className="p-20 text-center font-bold text-slate-400 font-sans">Select a Goods Receipt to process inbound flow.</div>;

  const columns = [
    {
      key: "productSKU",
      label: "SKU",
      render: (v) => <span className="font-mono font-bold text-slate-700">{v}</span>,
    },
    {
      key: "productName",
      label: "Product",
      render: (v) => <div className="text-sm font-medium">{v}</div>,
    },
    {
       key: "expectedQty",
       label: "Ordered",
       render: (v) => <span className="font-bold text-slate-500">{fmt(v)}</span>
    },
    {
      key: "receivedQty",
      label: "Received",
      render: (v, row) => (
        <div className="flex items-center gap-2">
          <input 
            type="number"
            defaultValue={v}
            disabled={receipt?.data?.status === "Completed"}
            className="w-20 px-2 py-1.5 border border-slate-200 rounded-lg text-sm font-black focus:ring-2 focus:ring-blue-500/20 outline-none"
            onBlur={(e) => updateLineMutation.mutate({ lineId: row.id, receivedQty: Number(e.target.value) })}
          />
        </div>
      ),
    },
    {
      key: "qcStatus",
      label: "QC Status",
      render: (v) => <StatusBadge status={v || "Pending"} />,
    },
    {
      key: "putAwayLocationId",
      label: "Putaway Location",
      render: (v, row) => (
        <select 
          defaultValue={v || ""}
          className="bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-xs font-bold text-slate-700 focus:outline-none w-full"
          onChange={(e) => updateLineMutation.mutate({ lineId: row.id, putAwayLocationId: Number(e.target.value) })}
        >
          <option value="">— Select Location —</option>
          {locations?.data?.map(loc => (
            <option key={loc.id} value={loc.id}>{loc.locationCode} ({loc.zone})</option>
          ))}
        </select>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Profile */}
      <div className="flex items-start justify-between bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex gap-6">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-3xl">📥</div>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">{receipt?.data?.receiptNumber || "GR-NEW"}</h1>
              <StatusBadge status={receipt?.data?.status || "Draft"} />
            </div>
            <p className="text-sm font-medium text-slate-500">
              Supplier: <span className="text-slate-800 font-bold">{receipt?.data?.supplierName || "—"}</span> • 
              Expected: <span className="text-slate-800 font-bold">{fmtDate(receipt?.data?.expectedDate)}</span>
            </p>
          </div>
        </div>
        <div className="flex gap-2">
           <button className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all">
             Print Labels
           </button>
           <button className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all">
             Complete Receipt
           </button>
        </div>
      </div>

      {/* Progress Tabs */}
      <div className="flex border-b border-slate-200 gap-8">
         {[
           { id: "receiving", label: "01. Receiving", icon: "📥" },
           { id: "qc", label: "02. Quality Check", icon: "🔬" },
           { id: "putaway", label: "03. Putaway", icon: "🚜" },
         ].map(tab => (
           <button 
             key={tab.id}
             onClick={() => setActiveTab(tab.id)}
             className={`pb-4 text-sm font-black tracking-wider uppercase transition-all relative ${
               activeTab === tab.id ? "text-blue-600" : "text-slate-400 hover:text-slate-600"
             }`}
           >
             <span className="mr-2">{tab.icon}</span>
             {tab.label}
             {activeTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-t-full"></div>}
           </button>
         ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <DataTable 
          columns={columns}
          data={lines?.data || []}
          loading={linesLoading}
          emptyMsg="No items defined for this receipt."
        />
      </div>

      {/* Summary Footer */}
      <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200 flex justify-between items-center text-sm font-medium text-slate-500">
         <div className="flex gap-12">
            <div>Ordered Qty: <span className="text-slate-900 font-black">{fmt(lines?.data?.reduce((acc, l) => acc + l.expectedQty, 0))}</span></div>
            <div>Scanned Qty: <span className="text-blue-600 font-black">{fmt(lines?.data?.reduce((acc, l) => acc + (l.receivedQty || 0), 0))}</span></div>
            <div>Pending QC: <span className="text-amber-600 font-black">{lines?.data?.filter(l => !l.qcStatus).length} SKU</span></div>
         </div>
         <div className="italic">Inventory will be committed to <span className="font-bold text-slate-800">{receipt?.data?.warehouseName}</span> on completion.</div>
      </div>
    </div>
  );
}
