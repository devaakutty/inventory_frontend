"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/api";
import { Radio, Activity, Zap, ShieldCheck, Mail, Save } from "lucide-react";

export default function NotifsPage() {
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({
    low_stock: true,
    order_conf: true,
    security_logs: false,
    sys_maint: true,
  });

  // ✅ FETCH SAVED NOTIFICATION PREFERENCES
  const fetchSettings = async () => {
    setLoading(true);
    const res = await apiRequest("/auth/me"); // Or a specific /settings endpoint if you have one
    if (res.success && res.data.notification_prefs) {
      setSettings(JSON.parse(res.data.notification_prefs));
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // ✅ TOGGLE LOCAL STATE
  const toggleSwitch = (key: string) => {
    setSettings((prev: any) => ({ ...prev, [key]: !prev[key] }));
  };

  // ✅ SAVE TO DATABASE
  const handleSave = async () => {
    setLoading(true);
    // Assuming your user update endpoint can handle notification_prefs
    const res = await apiRequest("/auth/update-settings", "PUT", {
      notification_prefs: JSON.stringify(settings)
    });

    if (res.success) {
      alert("PROTOCOL_SYNC_COMPLETE ✅");
    }
    setLoading(false);
  };

  const getIcon = (key: string) => {
    switch (key) {
      case "low_stock": return <Activity size={14} />;
      case "order_conf": return <Mail size={14} />;
      case "security_logs": return <ShieldCheck size={14} />;
      default: return <Zap size={14} />;
    }
  };

  const getLabel = (key: string) => {
    return key.toUpperCase().replace(/_/g, " ");
  };

  return (
    <div className="max-w-4xl space-y-12 animate-in fade-in slide-in-from-top-4 duration-500 text-white">
      
      {/* HEADER SECTION */}
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-2xl font-black uppercase italic tracking-tighter">Alert Protocol</h3>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.4em] mt-1">System event distributions & node pings</p>
        </div>
        
        <button 
          onClick={handleSave}
          disabled={loading}
          className="flex items-center gap-2 bg-gradient-to-r from-pink-500 to-purple-500 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest italic hover:opacity-90 transition-all shadow-lg shadow-pink-500/20 active:scale-95"
        >
          <Save size={14} className={loading ? "animate-spin" : ""} />
          {loading ? "Syncing..." : "Save Protocol"}
        </button>
      </div>

      {/* SIGNAL STATUS */}
      <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2 rounded-xl w-fit">
        <Radio size={12} className="text-pink-500 animate-pulse" />
        <span className="text-[9px] font-black uppercase italic tracking-widest text-zinc-400">Signal: Optimal</span>
      </div>

      {/* NOTIFICATION GRID */}
      <div className="grid gap-4">
        {Object.keys(settings).map((key) => {
          const isActive = (settings as any)[key];
          
          return (
            <div 
              key={key} 
              onClick={() => toggleSwitch(key)}
              className={`group flex justify-between items-center p-6 rounded-[2rem] border transition-all duration-500 cursor-pointer ${
                isActive 
                ? "bg-white/[0.04] border-white/10 shadow-lg shadow-pink-500/5" 
                : "bg-transparent border-white/[0.03] opacity-60 hover:opacity-100"
              }`}
            >
              <div className="flex items-center gap-5">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                  isActive ? "bg-gradient-to-br from-pink-500/20 to-purple-500/20 text-pink-500" : "bg-white/5 text-zinc-600"
                }`}>
                  {getIcon(key)}
                </div>

                <div>
                  <span className={`text-[11px] font-black uppercase italic tracking-wider transition-colors ${
                    isActive ? "text-white" : "text-zinc-500"
                  }`}>
                    {getLabel(key)}
                  </span>
                  <p className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest mt-0.5">
                    {isActive ? "Transmission: Active" : "Transmission: Blocked"}
                  </p>
                </div>
              </div>
              
              <div className={`relative w-12 h-6 rounded-full transition-all duration-500 p-1 ${
                isActive ? "bg-gradient-to-r from-pink-500 to-purple-500 shadow-[0_0_15px_rgba(236,72,153,0.3)]" : "bg-zinc-800"
              }`}>
                <div className={`w-4 h-4 bg-white rounded-full shadow-md transition-all duration-500 transform ${
                  isActive ? "translate-x-6" : "translate-x-0"
                }`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* FOOTER NOTE */}
      <div className="p-6 bg-white/[0.02] border border-white/5 rounded-3xl italic">
        <p className="text-[9px] text-zinc-600 font-bold uppercase leading-loose text-center">
          Note: Protocol changes are applied globally to all synchronized organization nodes.
        </p>
      </div>

    </div>
  );
}