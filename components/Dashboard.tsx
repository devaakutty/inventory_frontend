"use client";

import { useEffect, useState, useCallback } from "react";
import { apiRequest } from "@/services/api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Users,
  Activity,
  Layers,
  BarChart3,
  TrendingUp,
  Zap,
  ShieldCheck,
} from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState({
    users: 0,
    logs: 0,
    plans: 0,
    owners: 0, 
  });
  const [health, setHealth] = useState(0);
  const router = useRouter();
  const [planInfo, setPlanInfo] = useState({
    plan: "",
    expiry: "",
  });
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);


  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // 🔥 DASHBOARD DATA
      const res = await apiRequest("/admin/dashboard");
      const d = res.data;

      if (!d) {
        console.error("Dashboard data missing", res);
        return;
      }

      setStats({
        users: d.totalUsers || 0,
        logs: d.totalLogs || 0,
        plans: d.totalPlans || 0,
        owners: d.ownerCount || 0,
      });

      setHealth(d.health || 0);

      // 🔥 GET PLAN INFO
      const userRes = await apiRequest("/auth/users");

      setPlanInfo({
        plan: userRes.plan || "free",
        expiry: userRes.expiry || null,
      });

      // 🔥 GET PAYMENTS
      const payRes = await apiRequest("/payments");
      setPayments(payRes.data || []);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Graph Calculations
  const total = stats.users + stats.logs + stats.plans || 1;
  // Ensure bars are visible by setting a minimum height of 5% if data exists
  const userPerc = stats.users > 0 ? Math.max((stats.users / total) * 100, 5) : 0;
  const logPerc = stats.logs > 0 ? Math.max((stats.logs / total) * 100, 5) : 0;
  const planPerc = stats.plans > 0 ? Math.max((stats.plans / total) * 100, 5) : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto p-4 md:p-10 min-h-screen bg-[#0F172A00] text-[#E2E8F0] hide-scrollbar overflow-y-auto">
      {/* 🚀 HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
        <div className="flex items-center gap-5">
          <div className="p-4 rounded-[1.5rem] bg-gradient-to-br from-pink-500 to-purple-500 shadow-2xl shadow-pink-500/30">
            <BarChart3 className="w-7 h-7 text-[#FFFFFF]" />
          </div>
          <div>
            <h2 className="text-4xl font-black tracking-tighter text-[#F8FAFC] uppercase">
              System <span className="bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">Intelligence</span>
            </h2>
            <p className="text-[10px] text-zinc-500 font-mono tracking-[0.3em] uppercase mt-1">Global Dashboard Analytics</p>
          </div>
        </div>

        <button 
          onClick={fetchData}
          className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl text-xs font-black transition-all active:scale-95 shadow-lg text-[#F8FAFC]"
        >
          <Zap className="w-4 h-4 text-pink-500" />
          REFRESH STREAM
        </button>
      </div>

      {/* 📊 TOP MODELS (CORE STATS) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
        {[
          { label: "Accounts", val: stats.users, icon: Users, color: "text-pink-500", bg: "bg-pink-500/10", route: "/admin?tab=users" },
          {  label: "Owners", val: stats.owners, icon: Activity, color: "text-purple-500", bg: "bg-purple-500/10",route: "/admin?tab=users&role=owner"},
          { label: "System Plans", val: stats.plans, icon: Layers, color: "text-indigo-400", bg: "bg-indigo-400/10", route: "/admin?tab=plans" },
        ].map((item, idx) => (
          <div key={idx} onClick={() => router.push(item.route)} className="p-8 bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] shadow-2xl group hover:bg-white/[0.15] transition-all">
            <div className="flex justify-between items-center mb-4">
              <div className={`p-3 rounded-xl ${item.bg}`}>
                <item.icon className={`${item.color} w-5 h-5`} />
              </div>
              <TrendingUp className="text-emerald-500 w-4 h-4" />
            </div>
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{item.label}</p>
            <h3 className="text-4xl font-black text-[#F8FAFC] mt-1">{item.val}</h3>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8 mb-10">
        
        {/* 📈 GRAPH METHOD: DISTRIBUTION CHART */}
        <div className="lg:col-span-2 bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[3rem] p-10 shadow-2xl">
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-xl font-bold text-[#F8FAFC] uppercase tracking-tight flex items-center gap-3">
              <div className="w-1.5 h-6 bg-pink-500 rounded-full" /> Data Distribution
            </h3>
            <div className="flex gap-4 text-[10px] font-black text-zinc-400">
               <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-pink-500" /> USERS</span>
               <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-purple-500" /> LOGS</span>
            </div>
          </div>

          <div className="relative h-64 flex items-end gap-6 px-2">
            {/* Background Grid Lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-10">
              {[1, 2, 3, 4, 5].map(i => <div key={i} className="w-full border-t border-white" />)}
            </div>
            
            {/* Vertical Bar Graph Method */}
            <div className="flex-1 flex flex-col items-center gap-3 group relative h-full justify-end">
              <div 
                className="w-full bg-gradient-to-t from-pink-600 to-pink-400 rounded-t-2xl transition-all duration-1000 shadow-lg shadow-pink-500/20" 
                style={{ height: `${userPerc}%` }} 
              />
              <span className="text-[10px] font-bold text-zinc-400 uppercase">USR</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-3 group relative h-full justify-end">
              <div 
                className="w-full bg-gradient-to-t from-purple-600 to-purple-400 rounded-t-2xl transition-all duration-1000 shadow-lg shadow-purple-500/20" 
                style={{ height: `${logPerc}%` }} 
              />
              <span className="text-[10px] font-bold text-zinc-400 uppercase">LOG</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-3 group relative h-full justify-end">
              <div 
                className="w-full bg-gradient-to-t from-indigo-600 to-indigo-400 rounded-t-2xl transition-all duration-1000 shadow-lg shadow-indigo-500/20" 
                style={{ height: `${planPerc}%` }} 
              />
              <span className="text-[10px] font-bold text-zinc-400 uppercase">PLN</span>
            </div>
          </div>
        </div>

        {/* 🎯 CHART METHOD: RADIAL PULSE GAUGE */}
      <div className="w-full mb-10 flex justify-center">
        <div className="w-full max-w-md bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[3rem] p-10 shadow-2xl flex flex-col items-center justify-center text-center transition-all hover:bg-white/[0.12]">

          {/* TITLE */}
          <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em] mb-8">
            System Health
          </h3>

          {/* CIRCLE */}
          <div className="relative w-44 h-44 mb-8 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90">
              {/* Background */}
              <circle
                cx="88"
                cy="88"
                r="75"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                className="text-white/5"
              />

              {/* Progress */}
              <circle
                cx="88"
                cy="88"
                r="75"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                strokeDasharray="471"
                // strokeDashoffset={471 - 471 * 0.92}
                strokeDashoffset={471 - (471 * health) / 100}
                className="text-pink-500 drop-shadow-[0_0_15px_rgba(236,72,153,0.5)] transition-all duration-1000"
                strokeLinecap="round"
              />
            </svg>

            {/* TEXT */}
            <div className="absolute flex flex-col items-center">
              <span className="text-4xl font-black text-[#F8FAFC]">
                {health}%
              </span>
              <span className="text-[8px] font-bold text-emerald-400 uppercase tracking-widest">
                {health > 80
                ? "Optimized"
                : health > 50
                ? "Stable"
                : "Critical"}
              </span>
            </div>
          </div>

          {/* SECURITY */}
          <div className="flex items-center gap-3 px-5 py-2 bg-white/5 rounded-full border border-white/10 mb-6">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-[9px] font-black text-[#E2E8F0] uppercase tracking-widest">
              Security: Active
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2rem] p-6 mt-10">
        <h3 className="text-lg font-bold mb-4 text-white">Recent Payments</h3>

        {payments.length === 0 ? (
          <p className="text-zinc-400 text-sm">No payments yet</p>
        ) : (
          <div className="space-y-4">
            {payments.slice(0, 5).map((p: any, i: number) => (
              <div
                key={i}
                className="flex flex-col md:flex-row md:justify-between md:items-center border-b border-white/10 pb-4"
              >
                {/* LEFT: PLAN + DATE */}
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white">
                    {p.plan?.toUpperCase() || "PLAN"}
                  </span>

                  <span className="text-xs text-zinc-400 mt-1">
                    Paid on{" "}
                    {p.created_at
                      ? new Date(p.created_at).toLocaleString()
                      : "—"}
                  </span>
                </div>

                {/* RIGHT: DETAILS */}
                <div className="flex gap-4 mt-3 md:mt-0 text-xs items-center">
                  <span className="font-semibold text-white">
                    ₹{p.amount}
                  </span>

                  <span className="uppercase text-zinc-300">
                    {p.method}
                  </span>

                  <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-green-500/20 text-green-400">
                    {p.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      </div>

      {/* 🔥 THE ULTIMATE SCROLLBAR HIDER */}
      <style jsx global>{`
        *::-webkit-scrollbar {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
        }
        * {
          scrollbar-width: none !important;
          -ms-overflow-style: none !important;
        }
        html, body {
          background-color: #0F172A;
          overflow-x: hidden;
        }
      `}</style>
    </div>
  );
}