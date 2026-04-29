"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/api";

/* --- ICONS --- */
const ChartIcon = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M3 3v18h18M7 16l4-4 4 4 5-8"/></svg>;
const BoxIcon = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>;
const UserIcon = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/></svg>;

interface DashboardStats {
  inventoryValue: number;
  totalShipments: number;
  activeEntities: number;
  recentLogs: any[];
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    inventoryValue: 0,
    totalShipments: 0,
    activeEntities: 0,
    recentLogs: []
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [invRes, shipRes, custRes] = await Promise.all([
          apiRequest("/inventory"),
          // apiRequest("/inventory/shipments"),
          apiRequest("/shipments"),
          apiRequest("/customers")
        ]);

        const totalVal = invRes?.success
          ? invRes.data.reduce(
              (acc: number, item: any) =>
                acc + Number(item.price || 0) * Number(item.quantity || 0),
              0
            )
          : 0;

        setStats({
          inventoryValue: totalVal,
          totalShipments: shipRes?.success ? shipRes.data.length : 0,
          activeEntities: custRes?.success ? custRes.data.length : 0,
          recentLogs: shipRes?.success ? shipRes.data.slice(0, 8) : []
        });
      } catch (err) {
        console.error("Dashboard Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    /* REMOVED bg-[#0a0a0c] so the layout's gradient is visible */
    <div className="h-full overflow-y-auto no-scrollbar text-white px-8 py-8 animate-in fade-in duration-700 bg-transparent">
      
      {/* STATS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {[
          { label: "Inventory Value", value: `₹${stats.inventoryValue.toLocaleString()}`, icon: <BoxIcon /> },
          { label: "Shipments", value: stats.totalShipments, icon: <ChartIcon /> },
          { label: "Customers", value: stats.activeEntities, icon: <UserIcon /> }
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-white/10 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-8 relative overflow-hidden group transition-all hover:border-white/20 hover:scale-[1.02]"
          >
            {/* AMBIENT PINK GLOW */}
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-pink-500/10 blur-3xl rounded-full group-hover:bg-pink-500/20 transition-all" />

            <div className="flex justify-between items-start relative z-10">
              {/* GRADIENT ICON BOX */}
              <div className="p-4 bg-gradient-to-br from-pink-500 to-purple-500 rounded-2xl text-white shadow-[0_0_20px_rgba(236,72,153,0.3)]">
                {stat.icon}
              </div>
              <div className="text-[10px] font-black text-green-400 bg-green-500/10 px-2 py-1 rounded-lg border border-green-500/20">
                +10%
              </div>
            </div>

            <div className="mt-8 relative z-10">
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{stat.label}</p>
              <h2 className="text-3xl font-black text-white italic tracking-tighter mt-1">
                {loading ? "---" : stat.value}
              </h2>
            </div>
          </div>
        ))}
      </div>

      {/* RECENT LOGS SECTION - Updated Glass Card */}
      <div className="bg-white/10 backdrop-blur-2xl border border-white/10 rounded-[3rem] p-10 mb-10 shadow-2xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-1.5 h-1.5 rounded-full bg-pink-500 shadow-[0_0_10px_#ec4899] animate-pulse" />
          <h2 className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Recent Logistics Telemetry</h2>
        </div>

        <div className="space-y-4">
          {stats.recentLogs.length > 0 ? (
            stats.recentLogs.map((log: any, i) => (
              <div
                key={i}
                className="flex justify-between items-center p-5 bg-white/[0.03] border border-white/5 rounded-[1.5rem] hover:bg-white/[0.08] transition-all border-l-2 border-l-transparent hover:border-l-pink-500"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-black/40 flex items-center justify-center text-[10px] font-black text-pink-500 italic border border-white/5 shadow-inner">LOG</div>
                  <div>
                    <p className="text-xs font-black text-zinc-200 uppercase italic tracking-tight">
                      {log.shipment_order || "SHP-XXXX"}
                    </p>
                    <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">
                      Destination: {log.customer_name || "Internal Node"}
                    </p>
                  </div>
                </div>
                <span className="text-[9px] font-black text-pink-500 uppercase tracking-widest bg-pink-500/10 px-3 py-1 rounded-lg border border-pink-500/20">Active Sync</span>
              </div>
            ))
          ) : (
            <div className="py-20 flex flex-col items-center justify-center border border-dashed border-white/10 rounded-[2rem] bg-black/20 italic">
              <p className="text-[10px] text-zinc-600 uppercase font-black tracking-[0.3em]">NO_ACTIVE_TELEMETRY_FOUND</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}