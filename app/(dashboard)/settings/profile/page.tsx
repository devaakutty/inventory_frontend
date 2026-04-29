"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/api";
import { Fingerprint, Plus, Zap, Mail, User as UserIcon, Calendar, ShieldCheck } from "lucide-react";

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", email: "" });

  const fetchUser = async () => {
    setLoading(true);
    const res = await apiRequest("/auth/me");
    if (res.success) {
      setUser(res.data);
      setForm({
        name: res.data.name,
        email: res.data.email,
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleUpdate = async () => {
    const res = await apiRequest(`/auth/${user.id}`, "PUT", form);
    if (res.success) {
      alert("PROFILE_DATA_SYNCHRONIZED ✅");
      fetchUser();
    } else {
      alert("UPDATE_REJECTED");
    }
  };

  if (loading) return (
    <div className="h-full flex items-center justify-center">
      <p className="text-[10px] font-black uppercase tracking-[0.5em] text-zinc-500 animate-pulse">Initializing_Profile...</p>
    </div>
  );

  return (
    <div className="max-w-4xl space-y-12 animate-in fade-in slide-in-from-top-4 duration-500 text-white">
      
      {/* IDENTITY HEADER */}
      <div className="flex items-center gap-8">
        <div className="w-24 h-24 bg-gradient-to-br from-pink-500/20 to-purple-500/20 border border-white/10 rounded-3xl flex items-center justify-center relative shadow-2xl text-pink-500">
          <Fingerprint size={40} />
          <div className="absolute -bottom-2 -right-2 bg-white text-black p-1.5 rounded-lg shadow-lg">
            <Plus size={12} strokeWidth={4} />
          </div>
        </div>

        <div className="space-y-1">
          <h3 className="text-2xl font-black uppercase italic tracking-tighter">
            Identity Registry
          </h3>
          <div className="flex items-center gap-3">
             <span className="px-2 py-0.5 rounded bg-green-500/10 border border-green-500/20 text-green-400 text-[8px] font-black uppercase tracking-widest">
               Node_Status: Active
             </span>
             <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
               UID: {user?.id?.toString().padStart(4, '0')}
             </span>
          </div>
        </div>
      </div>

      {/* SYSTEM DETAILS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* EDITABLE FIELDS */}
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] text-zinc-500 font-black uppercase tracking-widest ml-1">
              <UserIcon size={12} /> Alias Name
            </label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="System_User"
              className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl outline-none focus:border-pink-500 text-sm italic transition-all font-medium"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] text-zinc-500 font-black uppercase tracking-widest ml-1">
              <Mail size={12} /> Protocol Email
            </label>
            <input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="user@node.io"
              className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl outline-none focus:border-pink-500 text-sm italic transition-all font-medium"
            />
          </div>
        </div>

        {/* READ-ONLY SYSTEM METADATA */}
        <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-8 space-y-6">
          <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-4 italic">Security Metadata</h4>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Zap size={16} className="text-purple-500" />
              <span className="text-[11px] font-bold text-zinc-400 uppercase">Access Tier</span>
            </div>
            <span className="text-[11px] font-black italic text-white uppercase tracking-tighter">Super_Admin</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Calendar size={16} className="text-pink-500" />
              <span className="text-[11px] font-bold text-zinc-400 uppercase">Registry Date</span>
            </div>
            <span className="text-[11px] font-black italic text-white uppercase tracking-tighter">
              {new Date(user?.created_at).toLocaleDateString()}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldCheck size={16} className="text-blue-500" />
              <span className="text-[11px] font-bold text-zinc-400 uppercase">Node Auth</span>
            </div>
            <span className="text-[11px] font-black italic text-green-400 uppercase tracking-tighter">Verified</span>
          </div>
        </div>
      </div>

      {/* FOOTER ACTIONS */}
      <div className="pt-4">
        <button
          onClick={handleUpdate}
          className="bg-gradient-to-r from-pink-500 to-purple-500 px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest italic shadow-xl shadow-pink-500/20 hover:scale-105 active:scale-95 transition-all"
        >
          Save Identity Changes
        </button>
      </div>

    </div>
  );
}