"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/api";
import { Globe, ShieldCheck, Building2, Hash, Calendar, Save } from "lucide-react";

export default function OrgPage() {
  const [org, setOrg] = useState<any>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);

  // ✅ FETCH ORG DATA
    const fetchOrg = async () => {
try {
    setLoading(true);

    const res = await apiRequest("/org");

    console.log("ORG RESPONSE:", res); // 🔍 debug

    if (res.success) {
    setOrg(res.data || null);

    if (res.data) {
        setName(res.data.name || "");
    } else {
        setName(""); // ✅ reset if no org
    }
    } else {
    console.error("ORG FETCH FAILED:", res.message);
    }

} catch (error) {
    console.error("FETCH ERROR:", error);
} finally {
    setLoading(false);
}
    };

  useEffect(() => {
    fetchOrg();
  }, []);

  // ✅ UPDATE ORG DATA
  const handleSave = async () => {
    if (!org) return;
    const res = await apiRequest(`/org/${org.id}`, "PUT", { name });

    if (res.success) {
      alert("ORGANIZATION_PARAMETERS_UPDATED ✅");
      fetchOrg();
    } else {
      alert("UPDATE_FAILED");
    }
  };

        if (!loading && !org) {
        return (
            <div className="text-center text-zinc-700 text-xs">
            No organization found. Create one 🚀
            </div>
        );
        }
  return (
    <div className="max-w-4xl space-y-12 animate-in fade-in slide-in-from-top-4 duration-500 text-white">
      
      {/* HEADER SECTION */}
      <div className="flex items-center gap-8">
        <div className="w-24 h-24 bg-gradient-to-br from-pink-500/20 to-purple-500/20 border border-white/10 rounded-3xl flex items-center justify-center shadow-2xl text-pink-500">
          <Building2 size={40} />
        </div>

        <div className="space-y-1">
          <h3 className="text-2xl font-black uppercase italic tracking-tighter">
            Organization Node
          </h3>
          <div className="flex items-center gap-3">
             <span className="px-2 py-0.5 rounded bg-green-500/10 border border-green-500/20 text-green-400 text-[8px] font-black uppercase tracking-widest">
               Status: Verified
             </span>
             <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
               Root Entity Management
             </span>
          </div>
        </div>
      </div>

      {/* PARAMETERS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* INPUT FIELD */}
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] text-zinc-500 font-black uppercase tracking-widest ml-1">
              <Building2 size={12} /> Entity Legal Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter Organization Name"
              className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl outline-none focus:border-pink-500 text-sm italic transition-all font-medium"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] text-zinc-500 font-black uppercase tracking-widest ml-1">
              <Globe size={12} /> Primary Timezone Node
            </label>
            <div className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-sm italic text-zinc-400 flex items-center gap-2 cursor-not-allowed">
              <Globe size={14} className="text-pink-500" />
              UTC +05:30 (Asia/Kolkata)
            </div>
          </div>
        </div>

        {/* NODE METADATA */}
        <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-8 space-y-6">
          <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-4 italic">Node Metadata</h4>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Hash size={16} className="text-purple-500" />
              <span className="text-[11px] font-bold text-zinc-400 uppercase">Entity ID</span>
            </div>
            <span className="text-[11px] font-black italic text-white uppercase tracking-tighter">
              ORG-{org?.id?.toString().padStart(4, '0')}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Calendar size={16} className="text-pink-500" />
              <span className="text-[11px] font-bold text-zinc-400 uppercase">Registry Date</span>
            </div>
            <span className="text-[11px] font-black italic text-white uppercase tracking-tighter">
              {new Date(org?.created_at || Date.now()).toLocaleDateString()}
            </span>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-white/5">
            <div className="flex items-center gap-3">
              <ShieldCheck size={16} className="text-green-500" />
              <span className="text-[11px] font-bold text-zinc-400 uppercase">Verification</span>
            </div>
            <span className="text-[11px] font-black italic text-green-400 uppercase tracking-tighter">Fully Secure</span>
          </div>
        </div>
      </div>

      {/* ACTION BUTTON */}
      <div className="pt-4">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 bg-gradient-to-r from-pink-500 to-purple-500 px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest italic shadow-xl shadow-pink-500/20 hover:scale-105 active:scale-95 transition-all"
        >
          <Save size={14} />
          Update Organization Registry
        </button>
      </div>

    </div>
  );
}