"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/services/api";

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await apiRequest("/auth/login", "POST", formData);
      if (res.success) {
        localStorage.setItem("token", res.token);
        router.push("/dashboard");
      } else {
        setError(res.message || "Invalid credentials sequence ❌");
      }
    } catch (err) {
      setError("System sync error ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] flex items-center justify-center p-6 overflow-hidden">
      <div className="absolute top-6 left-6">
        <button
          onClick={() => router.push("/")}
          className="text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-white transition-all"
        >
          ← Back
        </button>
      </div>
      {/* --- GLOW AMBIENT BACKGROUND --- */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 blur-[120px] rounded-full pointer-events-none" />

      {/* --- LOGIN CARD --- */}
      <div className="w-full max-w-md bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] p-10 shadow-2xl animate-in fade-in zoom-in-95 duration-500 relative z-10">
        
        {/* LOGO AREA */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-14 h-14 bg-gradient-to-br from-pink-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg shadow-pink-500/20 mb-4 transition-transform hover:scale-110">
            <span className="text-white font-black text-2xl italic">M</span>
          </div>
          <h1 className="text-2xl font-black text-white uppercase italic tracking-tighter">Access Terminal</h1>
          <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-[0.3em] mt-2 opacity-60">MyInventory Management v4.2</p>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest ml-1">Email Node</label>
            <input 
              required 
              type="email" 
              placeholder="user@system.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full bg-black/20 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:border-pink-500/40 outline-none transition-all placeholder:text-zinc-700" 
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Secret Sequence</label>
              <Link href="/forgot-password" size="sm" className="text-[8px] font-black text-pink-500 uppercase tracking-widest hover:underline opacity-80">Recovery</Link>
            </div>
            <input 
              required 
              type="password" 
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full bg-black/20 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:border-pink-500/40 outline-none transition-all placeholder:text-zinc-700" 
            />
          </div>

          {/* ERROR DISPLAY */}
          {error && (
            <div className="p-4 bg-pink-500/10 border border-pink-500/20 rounded-2xl animate-in shake duration-300">
              <p className="text-[10px] text-pink-400 font-black uppercase tracking-widest text-center">{error}</p>
            </div>
          )}

          {/* ACTION BUTTON */}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-pink-600 to-purple-600 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-pink-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {loading ? "Initializing..." : "Authorize Access"}
          </button>
        </form>

        {/* FOOTER */}
        <div className="mt-10 text-center">
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
            New Entity?{" "}
            <Link href="/register" className="text-pink-500 hover:text-pink-400 transition-colors">Create Ledger</Link>
          </p>
        </div>
      </div>

      {/* SYSTEM META */}
      <div className="absolute bottom-6 right-10 opacity-20 pointer-events-none">
          <span className="text-[8px] font-black text-white uppercase tracking-[0.5em]">SECURE_AUTH // NODE_GATEWAY</span>
      </div>
    </div>
  );
}