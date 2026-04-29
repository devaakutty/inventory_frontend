"use client";

import { useEffect, useState, useCallback } from "react";
import { apiRequest } from "@/services/api";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  plan?: string;
  plan_expiry?: string;
};

export default function ManageUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentRole, setCurrentRole] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [plan, setPlan] = useState<string>("free");
  const [expiry, setExpiry] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
    setCurrentRole(localStorage.getItem("role"));
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    const res = await apiRequest("/auth/users");

    if (res.success) {
      setUsers(Array.isArray(res.data) ? res.data : []);
      setPlan(res.plan || "free");        // ✅ NEW
      setExpiry(res.expiry || null);      // ✅ NEW
    } else {
      setUsers([]);
    }

    setLoading(false);
  };

  const handleUpdateRole = async (newRole: string) => {
    if (!selectedUser) return;
    setIsUpdating(true);
    
    const res = await apiRequest(`/auth/user/${selectedUser.id}`, "PUT", { role: newRole });
    
    if (res.success) {
      // Update the user list in the background
      setUsers(users.map(u => u.id === selectedUser.id ? { ...u, role: newRole } : u));
      // Update the currently viewed user in the modal
      setSelectedUser({ ...selectedUser, role: newRole });
    } else {
      alert(res.message);
    }
    setIsUpdating(false);
  };

  const deleteUser = async (id: string) => {
    if (!confirm("Are you sure? This action is permanent.")) return;
    const res = await apiRequest(`/auth/user/${id}`, "DELETE");
    if (res.success) setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  return (
    <div className="max-w-6xl mx-auto p-6 text-white min-h-screen overflow-y-auto hide-scrollbar">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h2 className="text-4xl font-black tracking-tight bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
            User Directory
          </h2>
          <p className="text-zinc-400 mt-1">Manage permissions and subscription tiers.</p>
        </div>
        <div className="bg-white/10 backdrop-blur-md border border-white/10 p-2 px-4 rounded-full flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse"></span>
          <span className="text-sm font-medium text-zinc-300">{users?.length || 0} Active Accounts</span>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20 animate-pulse">
           <p className="text-zinc-500 font-mono uppercase tracking-widest">Loading directory...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((user) => (
            <div 
              key={user.id}
              onClick={() => setSelectedUser(user)}
              className="group relative bg-white/10 backdrop-blur-2xl border border-white/10 p-6 rounded-[2.5rem] hover:border-pink-500/50 transition-all cursor-pointer shadow-xl"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-pink-500/30">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                {(currentRole === "admin" || currentRole === "owner") && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteUser(user.id); }}
                    className="opacity-0 group-hover:opacity-100 p-2 text-zinc-500 hover:text-pink-400 transition-all"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                )}
              </div>
              
              <h3 className="font-bold text-xl text-white">{user.name}</h3>
              <p className="text-zinc-400 text-sm mb-6">{user.email}</p>
              
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300">
                  {user.role}
                </span>

                {/* 👑 ONLY OWNER SHOW PLAN */}
                {user.role === "owner" && (
                  <>
                    <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-400">
                      {plan.toUpperCase()}
                    </span>

                    <span className="text-xs text-zinc-500">
                      {expiry
                        ? new Date(expiry).toLocaleDateString()
                        : "No expiry"}
                    </span>
                  </>
                )}

                {/* 👤 MEMBERS */}
                {user.role !== "owner" && (
                  <span className="text-xs text-zinc-500">
                    Uses org plan
                  </span>
                )}
              </div>

            </div>
          ))}
        </div>
      )}

      {/* MODAL - Details & Role Management */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xl flex items-center justify-center z-50 p-6">
          <div className="bg-white/10 backdrop-blur-3xl border border-white/20 rounded-[3rem] w-full max-w-sm overflow-hidden shadow-2xl relative">
            
            <div className="h-28 bg-gradient-to-r from-pink-500 to-purple-500" />
            
            <div className="p-8 pt-0 flex flex-col items-center">
              <div className="h-24 w-24 -translate-y-12 rounded-[2rem] bg-[#0c0c0e] border-[6px] border-white/10 shadow-xl flex items-center justify-center text-4xl font-black text-white">
                {selectedUser.name.charAt(0).toUpperCase()}
              </div>

              <h3 className="text-2xl font-black -mt-6 mb-1">{selectedUser.name}</h3>
              <p className="text-zinc-400 text-sm mb-8">{selectedUser.email}</p>

              <div className="w-full space-y-6">
                <div>
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] block mb-4 text-center">Update User Permissions</label>
                  <div className="grid grid-cols-3 gap-2">
                    {["member", "admin", "owner"].map((r) => (
                      <button
                        key={r}
                        disabled={isUpdating || (currentRole !== 'admin' && r === 'owner')}
                        onClick={() => handleUpdateRole(r)}
                        className={`py-3 text-[10px] font-black tracking-tighter rounded-xl border transition-all ${
                          selectedUser.role === r 
                          ? "bg-gradient-to-r from-pink-500 to-purple-500 border-transparent text-white shadow-lg shadow-pink-500/20" 
                          : "bg-white/5 border-white/10 text-zinc-400 hover:bg-white/10"
                        }`}
                      >
                        {r.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-white/5 rounded-3xl p-5 border border-white/10">
                   <div className="flex justify-between mb-2">
                      <span className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Plan</span>
                      <span className="text-pink-400 text-xs font-black uppercase">
                        {plan.toUpperCase()} (Team Plan)
                        </span>
                   </div>
                   <div className="flex justify-between">
                      <span className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Expires</span>
                      <span className="text-zinc-200 text-xs font-mono">
                        {selectedUser.plan_expiry ? new Date(selectedUser.plan_expiry).toLocaleDateString() : "Never"}
                      </span>
                   </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="w-full mt-8 py-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all border border-white/5"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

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