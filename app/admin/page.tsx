"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiRequest } from "@/services/api";
import Dashboard from "@/components/Dashboard";
import ManageUsers from "@/components/ManageUsers";
import SystemLogs from "@/components/SystemLogs";
import Plans from "@/components/Plans";
import Report from "@/components/Reports";
import Payments from "@/components/Payments";
import {
  LayoutDashboard,
  Users,
  Terminal,
  Layers,
  PieChart,
  LogOut,
  ShieldAlert,
  ArrowLeft,
  Activity
} from "lucide-react";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [toast, setToast] = useState<any>(null);
  // const [activeTab, setActiveTab] = useState("dashboard");
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeTab = searchParams.get("tab") || "dashboard";

  // 🔐 CHECK AUTH (ADMIN ONLY)
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      const res = await apiRequest("/auth/me");

      // 🔥 ONLY ADMIN ALLOWED
      if (res.success && res.user.role === "admin") {
        setIsAuthenticated(true);
      } else {
        localStorage.clear();
      }

      setLoading(false);
    };

    checkAuth();
  }, []);

  useEffect(() => {
    if (!searchParams.get("tab")) {
      router.replace("/admin?tab=dashboard");
    }
  }, [searchParams, router]);

  // 🔐 LOGIN
  const handleLogin = async (e: any) => {
    e.preventDefault();

    const res = await apiRequest("/auth/login", "POST", {
      email,
      password,
    });

    // ❌ failed
    if (!res.success || !res.token) {
      showToast("Login failed ❌", "error");
      return;
    }

    // ❌ not admin
    if (res.user.role !== "admin") {
      showToast("Admin only ❌", "error");
      return;
    }

    // ✅ success
    localStorage.setItem("token", res.token);
    localStorage.setItem("role", res.user.role);

    showToast("Login success ✅", "success");

    setIsAuthenticated(true);
  };

  // 🔐 LOGOUT FIX
  const exitAdmin = () => {
    localStorage.clear();

    // 🔥 important (fix your bug)
    window.location.replace("/");
  };

  // 🔔 TOAST
  const showToast = (message: string, type: string) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ⏳ LOADING
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // 🔐 LOGIN UI
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87]">

        {/* BACK BUTTON */}
        <button
          onClick={() => (window.location.href = "/")}
          className="mb-6 px-4 py-2 text-xs font-bold uppercase tracking-widest 
          bg-white/10 border border-white/20 rounded-lg text-white 
          hover:bg-white/20 transition-all"
        >
          ← Back
        </button>

        {/* LOGIN CARD */}
        <form
          onSubmit={handleLogin}
          className="bg-white/10 backdrop-blur-2xl border border-white/20 p-8 rounded-2xl w-[320px] shadow-xl"
        >
          <div className="flex flex-col items-center mb-6">
            <div className="w-14 h-14 bg-gradient-to-r from-pink-500 to-purple-500 rounded-xl flex items-center justify-center mb-3">
              <ShieldAlert className="text-white" />
            </div>

            <h2 className="text-white text-lg font-bold">
              Admin Login
            </h2>
          </div>

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full mb-4 p-3 rounded-lg bg-white/10 text-white outline-none"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full mb-6 p-3 rounded-lg bg-white/10 text-white outline-none"
          />

          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold"
          >
            Login
          </button>
        </form>

        {/* TOAST */}
        {toast && (
          <div className={`fixed top-5 right-5 px-6 py-3 rounded-xl text-sm font-bold shadow-lg z-50
            ${
              toast.type === "success"
                ? "bg-green-500 text-white"
                : "bg-red-500 text-white"
            }`}>
            {toast.message}
          </div>
        )}
      </div>
    );
  }

  // 🔥 ADMIN DASHBOARD
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] text-white p-6">

      {/* HEADER */}
{/* 🚀 SYSTEM COMMAND HEADER */}
<div className="flex items-center justify-between mb-12 bg-white/10 backdrop-blur-2xl px-8 py-6 rounded-[2.5rem] border border-white/20 shadow-2xl relative z-10">
  <div className="flex items-center gap-5">
    {/* Icon with Brand Gradient */}
    <div className="p-3.5 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-500 shadow-lg shadow-pink-500/30 ring-1 ring-white/20">
      <Activity className="w-6 h-6 text-white" />
    </div>
    
    <div>
      <h1 className="text-2xl font-black text-[#F8FAFC] tracking-tighter uppercase italic leading-none">
        Moyo <span className="text-pink-500 italic">Admin</span>
      </h1>
      <div className="flex items-center gap-2 mt-1.5">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <p className="text-[9px] text-zinc-500 font-mono tracking-[0.3em] uppercase">Control Terminal v2.0</p>
      </div>
    </div>
  </div>

  <button
    onClick={exitAdmin}
    className="group flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-[0.2em] text-[#F8FAFC] hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/20 transition-all active:scale-95 shadow-xl"
  >
    <LogOut className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
    End Session
  </button>
</div>

    {/* 📑 TAB NAVIGATION PILL */}
    <div className="flex flex-wrap gap-3 mb-12 bg-white/10 backdrop-blur-2xl p-2 rounded-[2rem] border border-white/20 w-fit shadow-2xl relative z-10">
      {[
        { id: "dashboard", label: "Intelligence", icon: LayoutDashboard },
        { id: "users", label: "Registry", icon: Users },
        { id: "logs", label: "Events", icon: Terminal },
        { id: "plans", label: "Subscription", icon: Layers },
        { id: "reports", label: "Analytics", icon: PieChart },
         { id: "payments", label: "PlanBilling", icon: Activity },
      ].map((tab) => (
        <button
          key={tab.id}
          // onClick={() => router.push(`/admin?tab=${tab.id}`)}
          onClick={() => router.push(`/admin?tab=${tab.id}`, { scroll: false })}
          className={`flex items-center gap-3 px-7 py-3.5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all duration-500
            ${
              activeTab === tab.id
                ? "bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg shadow-pink-500/30 scale-105"
                : "text-zinc-500 hover:text-[#F8FAFC] hover:bg-white/5"
            }`}
        >
          <tab.icon 
            className={`w-4 h-4 transition-colors ${activeTab === tab.id ? 'text-white' : 'text-zinc-500'}`} 
          />
          {tab.label}
        </button>
      ))}
    </div>

      {/* CONTENT */}
      {activeTab === "dashboard" && <Dashboard />}
      {activeTab === "users" && <ManageUsers />}
      {activeTab === "logs" && <SystemLogs />}
      {activeTab === "plans" && <Plans />}
      {activeTab === "reports" && <Report />}
      {activeTab === "payments" && <Payments />}
    </div>
  );
}