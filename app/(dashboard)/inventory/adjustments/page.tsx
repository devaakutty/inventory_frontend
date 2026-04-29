"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/api"; 
import { RotateCw } from "lucide-react";

type Adjustment = {
  id: number;
  product_name: string;
  quantity: number;
  type: "IN" | "OUT";
  description: string;
  created_at: string;
};

export default function AdjustmentsPage() {
  const [data, setData] = useState<Adjustment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchData = async () => {
    setLoading(true);
    const result = await apiRequest("/inventory/adjustments/history");
    if (result.success) {
      setData(result.data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredData = data.filter((item) =>
    item.product_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-10 min-h-screen bg-transparent text-white">
      {/* HEADER */}
      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-4xl font-black uppercase italic text-white">Stock Adjustments</h1>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Transaction History</p>
        </div>

        {/* REFRESH BUTTON (Matches your Download style) */}
        <button
          onClick={fetchData}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-[10px] font-bold uppercase hover:bg-white/10 transition-all active:scale-95"
        >
          <RotateCw size={14} className={`${loading ? "animate-spin" : ""}`} />
          {/* <span>Refresh Logs</span> */}
        </button>
      </div>

      {/* SEARCH BAR */}
      <div className="bg-white/[0.03] backdrop-blur-3xl border border-white/10 p-4 rounded-xl mb-6">
        <input
          placeholder="Filter by product name..."
          className="bg-transparent w-full outline-none text-sm text-white"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* HISTORY TABLE */}
      <div className="bg-white/[0.03] backdrop-blur-3xl border border-white/10 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="text-[10px] uppercase tracking-wider text-zinc-500 border-b border-white/5">
              <th className="p-5 text-left font-medium">Date</th>
              <th className="p-5 text-left font-medium">Product</th>
              <th className="p-5 text-left font-medium">Type</th>
              <th className="p-5 text-left font-medium">Quantity</th>
              <th className="p-5 text-left font-medium">Reason</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {loading ? (
              <tr><td colSpan={5} className="text-center p-20 text-zinc-500">Loading history...</td></tr>
            ) : filteredData.length === 0 ? (
              <tr><td colSpan={5} className="text-center p-20 text-zinc-500">No adjustments found</td></tr>
            ) : (
              filteredData.map((item) => (
                <tr key={item.id} className="hover:bg-white/5 border-b border-white/[0.02] last:border-0 transition-colors">
                  <td className="p-5 text-zinc-500 font-mono text-xs">
                    {new Date(item.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-5 font-bold">{item.product_name}</td>
                  <td className="p-5">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                      item.type === 'IN' 
                        ? 'bg-green-500/10 text-green-500' 
                        : 'bg-red-500/10 text-red-500'
                    }`}>
                      {item.type}
                    </span>
                  </td>
                  <td className={`p-5 font-bold ${item.type === 'IN' ? 'text-white' : 'text-zinc-400'}`}>
                    {item.type === 'IN' ? `+${item.quantity}` : `-${item.quantity}`}
                  </td>
                  <td className="p-5 text-zinc-500 italic text-xs">
                    {item.description || "No description"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}