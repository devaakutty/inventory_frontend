"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/api";
import { BarChart3, TrendingUp, Package, Activity, History } from "lucide-react";

export default function ReportsPage() {
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  // Initializing with 0 to prevent "NaN" or "undefined" during first render
  const [overview, setOverview] = useState<any>({
    totalSales: 0,
    totalItems: 0,
    recentSales: [],
    monthlySales: []
  });

  const [health, setHealth] = useState<any>({
  storage: 0,
  sync: 0,
  latest: ""
});

  const fetchData = async () => {
    setLoading(true);
    // 1. Get Dashboard Overview (Sales & Count)
    // const statsRes = await apiRequest("/reports");
    const res = await apiRequest("/reports"); // keep this
    if (res.success) {
      setOverview(res.data);
    }

    // 2. Get Activity Logs
    const activityRes = await apiRequest("/reports/activity");
    if (activityRes.success) {
      setActivity(activityRes.data);

      // ✅ NEW
    const healthRes = await apiRequest("/reports/health");
    if (healthRes.success) setHealth(healthRes.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="h-screen flex flex-col p-10 bg-transparent text-white overflow-hidden">
      
      {/* HEADER - Fixed */}
      <div className="flex-shrink-0 flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-black uppercase italic tracking-tighter">Analytical Ledger</h1>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.4em] mt-1">SaaS Inventory Performance Metrics</p>
        </div>
        
        <button 
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest italic hover:bg-white/10 transition-all active:scale-95 disabled:opacity-50"
        >
          <History size={14} className={loading ? "animate-spin" : ""} />
          {loading ? "Syncing..." : "Refresh Registry"}
        </button>
      </div>

      {/* SCROLLABLE AREA - No Scrollbar */}
      <div className="flex-1 overflow-y-auto no-scrollbar space-y-10 pb-20">
        
        {/* STAT CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { 
              label: "Gross Revenue", 
              val: `₹${Number(overview?.totalSales || 0).toLocaleString()}`, 
              icon: <TrendingUp size={20}/>, 
              color: "text-green-400" 
            },
            { 
              label: "Product Catalog", 
              val: `${overview?.totalItems || 0} Items`, 
              icon: <Package size={20}/>, 
              color: "text-white" 
            },
            { 
              label: "System Logs", 
              val: `${activity?.length || 0} Entries`, 
              icon: <Activity size={20}/>, 
              color: "text-purple-400" 
            },
            { 
              label: "Node Status", 
              val: "Active", 
              icon: <BarChart3 size={20}/>, 
              color: "text-pink-500" 
            },
          ].map((card, i) => (
            <div key={i} className="bg-white/[0.03] backdrop-blur-3xl border border-white/10 p-6 rounded-3xl shadow-2xl">
              <div className="p-3 bg-white/5 rounded-2xl text-zinc-400 w-fit mb-4">{card.icon}</div>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">{card.label}</p>
              <p className={`text-2xl font-black italic mt-1 ${card.color}`}>
                {loading ? "..." : card.val}
              </p>
            </div>
          ))}
        </div>

        {/* BOTTOM SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* ACTIVITY PROTOCOL - Dynamic Data from reportModel.js */}
          <div className="lg:col-span-2 bg-white/[0.03] backdrop-blur-3xl border border-white/10 rounded-[2.5rem] flex flex-col min-h-[400px]">
            <div className="p-8 border-b border-white/5 flex justify-between items-center">
              <h2 className="text-xs font-black uppercase tracking-[0.3em] italic">Activity Protocol</h2>
              <div className="bg-gradient-to-r from-pink-500 to-purple-500 h-1 w-20 rounded-full shadow-[0_0_10px_#ec4899]"></div>
            </div>
            
            <div className="p-8 space-y-6">
              {!loading && activity.length > 0 ? (
                activity.map((log: any) => (
                  <div key={log.id} className="flex items-center justify-between group border-b border-white/[0.02] pb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-zinc-500 group-hover:text-pink-500 transition-colors">
                        <Activity size={16} />
                      </div>
                      <div>
                        {/* Accessing the 'message' column from your activity_logs table */}
                        <p className="text-[11px] font-black uppercase italic">{log.message}</p>
                        <p className="text-[9px] text-zinc-600 font-bold uppercase">
                          {new Date(log.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <span className="text-[8px] font-black uppercase italic text-zinc-700">Verified</span>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-20 italic py-20">
                   <p className="text-[10px] font-black uppercase tracking-[0.5em]">
                     {loading ? "ACCESSING_LEDGER..." : "NO_ACTIVITY_LOGGED"}
                   </p>
                </div>
              )}
            </div>
          </div>

          {/* SYSTEM HEALTH - Visualized Data */}
        <div className="bg-gradient-to-b from-pink-500 to-purple-500 p-[1px] rounded-[2.5rem] h-fit sticky top-0">
          
          {/* INNER CARD */}
          <div className="bg-[#0a0a0c6] rounded-[2.5rem] p-8 flex flex-col">

            {/* TITLE */}
            <h2 className="text-xs font-black uppercase tracking-[0.3em] italic mb-8">
              System Health
            </h2>

            {/* PROGRESS SECTION */}
            <div className="space-y-8 flex-1">

              {/* STORAGE */}
              <div>
                <div className="flex justify-between text-[10px] font-black uppercase italic mb-2">
                  <span className="text-zinc-500">Storage Capacity</span>
                  <span className="text-white">{health?.storage ?? 0}%</span>
                </div>

                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-pink-500 shadow-[0_0_10px_#ec4899] transition-all duration-500"
                    style={{ width: `${health?.storage ?? 0}%` }}
                  />
                </div>
              </div>

              {/* SYNC */}
              <div>
                <div className="flex justify-between text-[10px] font-black uppercase italic mb-2">
                  <span className="text-zinc-500">Node Sync</span>
                  <span className="text-white">{health?.sync ?? 0}%</span>
                </div>

                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-500 shadow-[0_0_10px_#a855f7] transition-all duration-500"
                    style={{ width: `${health?.sync ?? 0}%` }}
                  />
                </div>
              </div>

            </div>

            {/* FOOTER */}
            <div className="mt-10 pt-6 border-t border-white/5">
              <p className="text-[9px] text-zinc-500 font-bold uppercase mb-2">
                Latest Entry
              </p>

              <p className="text-[10px] italic text-zinc-400 truncate">
                {health?.latest || "No activity yet"}
              </p>
            </div>

          </div>
        </div>

        </div>
      </div>
    </div>
  );
}