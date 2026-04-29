"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/api";
import { PieChart, Users, Activity, Layers, ShieldCheck } from "lucide-react";

export default function Report() {
  const [stats, setStats] = useState({
    users: 0,
    logs: 0,
    plans: 0,
    adminCount: 0,
    ownerCount: 0,
    memberCount: 0,
  });

  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, logsRes, plansRes] = await Promise.all([
          apiRequest("/auth/users"),
          apiRequest("/logs"),
          apiRequest("/plans"),
        ]);

        const userList = Array.isArray(usersRes.data) ? usersRes.data : [];

        const roleCounts = userList.reduce(
          (acc: any, user: any) => {
            const role = (user.role || "member").toLowerCase();
            acc[role] = (acc[role] || 0) + 1;
            return acc;
          },
          { admin: 0, owner: 0, member: 0 }
        );

        setStats({
          users: userList.length,
          logs: logsRes.data?.length || 0,
          plans: plansRes.data?.length || 0,
          adminCount: roleCounts.admin,
          ownerCount: roleCounts.owner,
          memberCount: roleCounts.member,
        });

        setRecentLogs((logsRes.data || []).slice(0, 5));
      } catch (err) {
        console.error("Report error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-[#0F172A0] p-6 md:p-10 text-[#E2E8F0] hide-scrollbar overflow-y-auto">
      <div className="max-w-6xl mx-auto">
        
        {/* 🔥 HEADER */}
        <div className="flex items-center gap-5 mb-12">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-500 shadow-lg shadow-pink-500/20">
            <PieChart className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-4xl font-black tracking-tighter text-[#F8FAFC] uppercase">
              Admin <span className="bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">Reports</span>
            </h2>
            <p className="text-xs font-mono tracking-[0.2em] text-zinc-500 uppercase">
              System Intelligence Overview
            </p>
          </div>
        </div>

        {/* 📊 CORE STATS MODELS */}
        <div className="grid md:grid-cols-3 gap-8 mb-10">
          <div className="p-8 bg-white/10 backdrop-blur-xl rounded-[2.5rem] border border-white/20 shadow-2xl transition-all hover:bg-white/[0.15]">
            <div className="flex justify-between items-center mb-4">
              <Users className="w-6 h-6 text-pink-500" />
              <div className="h-1 w-12 bg-pink-500/20 rounded-full" />
            </div>
            <p className="text-[10px] font-black text-zinc-700 uppercase tracking-widest">Total Users</p>
            <h3 className="text-4xl font-black text-[#F8FAFC] mt-1">{stats.users}</h3>
          </div>

          <div className="p-8 bg-white/10 backdrop-blur-xl rounded-[2.5rem] border border-white/20 shadow-2xl transition-all hover:bg-white/[0.15]">
            <div className="flex justify-between items-center mb-4">
              <Activity className="w-6 h-6 text-purple-500" />
              <div className="h-1 w-12 bg-purple-500/20 rounded-full" />
            </div>
            <p className="text-[10px] font-black text-zinc-700 uppercase tracking-widest">System Logs</p>
            <h3 className="text-4xl font-black text-[#F8FAFC] mt-1">{stats.logs}</h3>
          </div>

          <div className="p-8 bg-white/10 backdrop-blur-xl rounded-[2.5rem] border border-white/20 shadow-2xl transition-all hover:bg-white/[0.15]">
            <div className="flex justify-between items-center mb-4">
              <Layers className="w-6 h-6 text-pink-500" />
              <div className="h-1 w-12 bg-pink-500/20 rounded-full" />
            </div>
            <p className="text-[10px] font-black text-zinc-700 uppercase tracking-widest">Active Plans</p>
            <h3 className="text-4xl font-black text-[#F8FAFC] mt-1">{stats.plans}</h3>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* 👥 ROLE DISTRIBUTION MODEL */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-[3rem] p-10 shadow-2xl">
            <div className="flex items-center gap-3 mb-8">
              <ShieldCheck className="w-5 h-5 text-pink-500" />
              <h3 className="text-xl font-bold text-[#F8FAFC] uppercase tracking-tight">User Permissions</h3>
            </div>

            <div className="space-y-6">
              {[
                { label: "Members", count: stats.memberCount, color: "bg-white/10" },
                { label: "Admins", count: stats.adminCount, color: "bg-purple-500/40 text-purple-300" },
                { label: "Owners", count: stats.ownerCount, color: "bg-gradient-to-r from-pink-500 to-purple-600" },
              ].map((role, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl">
                  <span className="text-sm font-bold text-[#E2E8F0] uppercase tracking-tighter">{role.label}</span>
                  <div className={`px-4 py-1 rounded-full text-xs font-black ${role.color}`}>
                    {role.count}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 🧾 RECENT ACTIVITY MODEL */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-[3rem] p-10 shadow-2xl">
            <h3 className="text-xl font-bold text-[#F8FAFC] uppercase tracking-tight mb-8">Recent Activity</h3>

            {recentLogs.length === 0 ? (
              <p className="text-zinc-600 text-sm italic font-mono uppercase tracking-widest text-center py-10">No events found</p>
            ) : (
              <div className="space-y-4">
                {recentLogs.map((log, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl bg-white/5 border border-white/5 transition-all hover:bg-white/10 group"
                  >
                    <p className="text-sm text-[#E2E8F0] font-bold group-hover:text-pink-400 transition-colors">
                      {log.action}
                    </p>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-[10px] text-zinc-300 font-mono">
                        {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="text-[9px] px-2 py-0.5 bg-white/5 border border-white/10 rounded uppercase font-black text-zinc-700 group-hover:text-pink-400 transition-colors">
                        Live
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
    </div>
  );
}