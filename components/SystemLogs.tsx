"use client";

import { useEffect, useState, useCallback } from "react";
import { apiRequest } from "@/services/api";
import { Activity, RefreshCcw, Clock, ChevronRight } from "lucide-react";

type Log = {
  id: number;
  action: string;
  created_at: string;
  user_name: string;
  user_role: string;
};

export default function SystemLogs() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"today" | "week" | "month" | "all">("all");
  const [search, setSearch] = useState("");

const filterLogs = (logs: Log[]) => {
  const now = new Date();

  return logs.filter((log) => {
    const logDate = new Date(log.created_at);

    // 🗓 TIME FILTER
    if (filter === "today") {
      if (logDate.toDateString() !== now.toDateString()) return false;
    }

    if (filter === "week") {
      const weekAgo = new Date();
      weekAgo.setDate(now.getDate() - 7);
      if (logDate < weekAgo) return false;
    }

    if (filter === "month") {
      if (
        logDate.getMonth() !== now.getMonth() ||
        logDate.getFullYear() !== now.getFullYear()
      ) {
        return false;
      }
    }

    // 🔍 SEARCH FILTER (name + role)
    if (search) {
      const text = search.toLowerCase();

      const matchName = log.user_name.toLowerCase().includes(text);
      const matchRole = log.user_role.toLowerCase().includes(text);

      if (!matchName && !matchRole) return false;
    }

    return true;
  });
};

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/logs");

      setLogs(Array.isArray(res.data) ? res.data : []);

    } catch (err) {
      console.error(err);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return (
      <div className="max-w-6x1 mx-auto p-4">
        
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6 px-2">
          
          {/* LEFT SIDE */}
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-500 shadow-lg shadow-pink-500/30">
              <Activity className="text-white w-5 h-5" />
            </div>
            <div>
              <h2 className="text-white font-bold tracking-tight">
                SYSTEM ACTIVITY
              </h2>
              <p className="text-[10px] text-zinc-400 font-mono tracking-widest uppercase">
                Node Log Stream
              </p>
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="flex items-center gap-3">

            {/* 🔍 SEARCH */}
            <input
              type="text"
              placeholder="Search name or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-zinc-400 outline-none focus:border-pink-500"
            />

            {/* 🔄 REFRESH */}
            <button
              onClick={fetchLogs}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs text-zinc-300 transition-all active:scale-95"
            >
              <RefreshCcw
                className={`w-4 h-4 ${
                  loading ? "animate-spin text-pink-400" : ""
                }`}
              />
              Refresh
            </button>

          </div>
        </div>

        <div className="flex gap-2 mb-4 px-2">
        {["all", "today", "week", "month"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={`px-3 py-1 text-xs rounded-full border ${
              filter === f
                ? "bg-gradient-to-br from-pink-500 to-purple-500"
                : "bg-white/5 text-zinc-500 border-white/0"
            }`}
          >
            {f.toUpperCase()}
          </button>
        ))}
      </div>

      {/* MAIN CONTAINER: GLASS OPACITY & BLUR */}
      <div className="bg-white/10 backdrop-blur-2xl rounded-[2.5rem] border border-white/10 p-6 shadow-2xl">
        
        {/* SCROLL AREA (HIDDEN SCROLLBAR) */}
        <div className="space-y-3 max-h-[550px] overflow-y-auto hide-scrollbar pr-1">
          
          {loading && logs.length === 0 ? (
            <div className="text-center py-20 flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-zinc-400 text-xs font-mono">SYNCHRONIZING...</p>
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-20 text-zinc-500 text-sm italic">
              No activity logs recorded.
            </div>
          ) : (
            // logs.map((log) => (
            filterLogs(logs).map((log) => (
              <div
                key={log.id}
                className="group relative flex items-center gap-4 p-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all duration-300"
              >
                {/* LEFT INDICATOR - Pink Accent on Hover */}
                <div className="w-1 h-10 bg-white/10 rounded-full group-hover:bg-gradient-to-b group-hover:from-pink-500 group-hover:to-purple-500 transition-all" />

                {/* AVATAR: Gradient Accent */}
                <div className="w-11 h-11 flex items-center justify-center rounded-xl bg-gradient-to-tr from-pink-500/20 to-purple-500/20 border border-pink-500/30 text-pink-400 font-black text-sm shadow-inner">
                  {log.user_name.slice(0, 2).toUpperCase()}
                </div>

                {/* TEXT CONTENT */}
                <div className="flex-1 min-w-0">
                  <div className="flex gap-2 items-center mb-0.5">
                    <p className="text-sm text-white font-bold truncate">
                      {log.user_name}
                    </p>
                    <span className="text-[9px] px-2 py-0.5 bg-pink-500/10 text-pink-400 border border-pink-500/20 rounded-full font-bold uppercase tracking-tighter">
                      {log.user_role}
                    </span>
                  </div>

                  <p className="text-sm text-zinc-300 line-clamp-1">
                    {log.action}
                  </p>
                </div>

                {/* TIME & DATE */}
                <div className="flex flex-col items-end gap-1 shrink-0">
                   <div className="text-[10px] text-zinc-400 font-mono flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-purple-400" />
                    {new Date(log.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-pink-500 transition-colors" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* HIDE SCROLLBAR CSS */}
        <style jsx global>{`
          /* Hide scrollbar for Chrome, Safari and Opera */
          ::-webkit-scrollbar {
            display: none !important;
          }

          /* Hide scrollbar for IE, Edge and Firefox */
          html, body {
            -ms-overflow-style: none !important;  /* IE and Edge */
            scrollbar-width: none !important;  /* Firefox */
          }

          .hide-scrollbar {
            -ms-overflow-style: none !important;
            scrollbar-width: none !important;
          }
          .hide-scrollbar::-webkit-scrollbar {
            display: none !important;
          }
        `}</style>
    </div>
  );
}