"use client";

import { useState } from "react";
import { apiRequest } from "@/services/api";
import { Lock, Smartphone, ShieldAlert, KeyRound, Eye, EyeOff } from "lucide-react";

export default function SecurityPage() {
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
  });

  // ✅ CHANGE PASSWORD
  const handleChangePassword = async () => {
    if (!form.currentPassword || !form.newPassword) {
      alert("PLEASE_INPUT_ALL_CREDENTIALS");
      return;
    }

    setLoading(true);
    const res = await apiRequest("/auth/change-password", "PUT", form);
    setLoading(false);

    if (res.success) {
      alert("ENCRYPTION_KEY_UPDATED ✅");
      setForm({ currentPassword: "", newPassword: "" });
    } else {
      alert(res.message || "UPDATE_REJECTED");
    }
  };

  // ✅ DELETE ACCOUNT
  const handleDelete = async () => {
    const confirmation = confirm("CRITICAL_ACTION: Permanent account deletion. Proceed?");
    if (!confirmation) return;

    const res = await apiRequest("/auth/delete-account", "DELETE");
    if (res.success) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
  };

  return (
    <div className="max-w-4xl space-y-12 animate-in fade-in slide-in-from-top-4 duration-500 text-white">
      
      {/* HEADER */}
      <div>
        <h3 className="text-2xl font-black uppercase italic tracking-tighter">
          Security Center
        </h3>
        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.4em] mt-1">
          Manage credentials and node protection
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* CHANGE PASSWORD SECTION */}
        <div className="bg-white/5 border border-white/10 p-8 rounded-[2rem] space-y-8 relative overflow-hidden">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded-lg">
              <KeyRound className="text-purple-500" size={18} />
            </div>
            <p className="text-[11px] font-black uppercase italic tracking-widest text-white">Update Encryption Key</p>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                placeholder="Current Password"
                className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl outline-none focus:border-purple-500/50 text-xs italic transition-all"
                value={form.currentPassword}
                onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
              />
            </div>

            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                placeholder="New Password"
                className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl outline-none focus:border-pink-500/50 text-xs italic transition-all"
                value={form.newPassword}
                onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              />
              <button 
                onClick={() => setShowPass(!showPass)}
                className="absolute right-4 top-4 text-zinc-500 hover:text-white"
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            onClick={handleChangePassword}
            disabled={loading}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-500 px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest italic shadow-xl shadow-pink-500/10 hover:opacity-90 active:scale-95 transition-all"
          >
            {loading ? "Synchronizing..." : "Update Password"}
          </button>
        </div>

        {/* 2FA & DANGER ZONE */}
        <div className="space-y-6">
          
          {/* 2FA STATUS */}
          <div className="bg-white/5 border border-white/10 p-6 rounded-3xl flex justify-between items-center group">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-pink-500/10 rounded-lg">
                <Smartphone className="text-pink-500" size={18} />
              </div>
              <div>
                <p className="text-[11px] font-black uppercase italic text-white">Two-Factor Auth</p>
                <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Mobile Node Sync</p>
              </div>
            </div>
            <span className="bg-zinc-800 px-3 py-1 rounded text-[8px] font-black uppercase tracking-widest italic text-zinc-500">Planned</span>
          </div>

          {/* DANGER ZONE */}
          <div className="bg-red-500/5 border border-red-500/20 p-8 rounded-[2rem] space-y-4">
            <div className="flex items-center gap-3 text-red-500">
              <ShieldAlert size={18} />
              <p className="text-[11px] font-black uppercase italic tracking-widest">Danger Zone</p>
            </div>

            <p className="text-[10px] text-zinc-500 font-bold uppercase leading-loose">
              Terminating this account will purge all associated node data permanently from the ledger.
            </p>

            <button
              onClick={handleDelete}
              className="w-full bg-red-500/10 border border-red-500/50 hover:bg-red-500 hover:text-white px-5 py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest italic text-red-500 transition-all"
            >
              Terminate Account
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}