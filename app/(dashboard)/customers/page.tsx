"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/api";
import { useRouter } from "next/navigation";

export default function CustomerListPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  /* --- POPUP STATES --- */
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [notification, setNotification] = useState<{msg: string, type: 'pos' | 'neg'} | null>(null);

  const fetchCustomers = async () => {
      try {
        setLoading(true);
        const res = await apiRequest("/customers");
        
        // If status is 204 or data is null, set to empty array
        if (res && res.success && Array.isArray(res.data)) {
          setCustomers(res.data);
        } else {
          setCustomers([]); // Explicitly set empty so "No entities found" shows
        }
      } catch (error) {
        setCustomers([]);
      } finally {
        setLoading(false); // Ensure loading stops
      }
    };

  useEffect(() => { fetchCustomers(); }, []);

  const notify = (msg: string, type: 'pos' | 'neg') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  /* --- ACTIONS --- */
  const handleDelete = async () => {
    if (!selectedCustomer) return;
    const res = await apiRequest(`/customers/${selectedCustomer.id}`, "DELETE");
    if (res.success) {
      notify("ENTITY_PURGED_SUCCESSFULLY", "pos");
      setCustomers(prev => prev.filter((c: any) => c.id !== selectedCustomer.id));
    } else {
      notify(res.message || "PURGE_COMMAND_REJECTED", "neg");
    }
    setShowDeleteModal(false);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiRequest(`/customers/${selectedCustomer.id}`, "PUT", selectedCustomer);
    if (res.success) {
      notify("ENTITY_DATA_SYNCHRONIZED", "pos");
      fetchCustomers();
      setShowEditModal(false);
    } else {
      notify("ERROR: SYNC_FAILED", "neg");
    }
  };

  return (
    <div className="h-full flex flex-col p-10 no-scrollbar overflow-hidden bg-transparent relative">
      
      {/* --- NOTIFICATION POP-UP --- */}
      {notification && (
        <div className={`fixed top-10 right-10 z-[100] px-8 py-4 rounded-2xl border backdrop-blur-2xl animate-in slide-in-from-right-10 duration-500 ${
          notification.type === 'pos' 
            ? 'bg-green-500/10 border-green-500/50 text-green-400' 
            : 'bg-red-500/10 border-red-500/50 text-red-400'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${notification.type === 'pos' ? 'bg-green-500 animate-pulse shadow-[0_0_8px_#22c55e]' : 'bg-red-500 animate-bounce shadow-[0_0_8px_#ef4444]'}`} />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] italic">{notification.msg}</span>
          </div>
        </div>
      )}

      {/* --- HEADER --- */}
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-black text-white uppercase italic tracking-tighter">Entity Ledger</h1>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.4em] mt-1">Registry of authorized customer nodes</p>
        </div>
        <button 
          onClick={() => router.push('customers/new')}
          className="bg-gradient-to-r from-pink-500 to-purple-500 px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest italic hover:scale-105 transition-all shadow-xl shadow-pink-500/20"
        >
          + Initialize Entity
        </button>
      </div>

      {/* --- DATA TABLE --- */}
      <div className="flex-1 overflow-y-auto no-scrollbar rounded-[2.5rem] border border-white/10 bg-white/[0.03] backdrop-blur-3xl shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-[#0a0a0c]/80 backdrop-blur-md z-20">
            <tr className="border-b border-white/10">
              <th className="px-10 py-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Status</th>
              <th className="px-10 py-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Legal Name</th>
              <th className="px-10 py-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Comm Uplink (Email/Phone)</th>
              <th className="px-10 py-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Location</th>
              <th className="px-10 py-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Operational</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-20">
                  <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.5em] animate-pulse">Scanning_Ledger...</span>
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-20 text-zinc-500 italic uppercase text-[10px] tracking-widest">
                  No entities found in registry
                </td>
              </tr>
            ) : (
              customers.map((customer: any) => (
                <tr key={customer.id} className="group hover:bg-white/[0.04] transition-all duration-300">
                  <td className="px-10 py-8">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_10px_#22c55e]" />
                  </td>
                  <td className="px-10 py-8">
                    <p className="text-lg font-black text-white italic uppercase tracking-tighter">{customer.name}</p>
                    <p className="text-[9px] text-zinc-500 font-bold tracking-[0.2em] mt-1">ENTITY_ID: {customer.id?.toString().padStart(4, '0')}</p>
                  </td>
                  <td className="px-10 py-8">
                    <p className="text-[11px] font-black text-zinc-200 lowercase">{customer.email}</p>
                    <p className="text-[9px] text-zinc-500 font-bold mt-1">{customer.phone}</p>
                  </td>
                  <td className="px-10 py-8">
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest truncate max-w-[150px]">
                      {customer.address || "NO_LOCATION_DATA"}
                    </p>
                  </td>
                  <td className="px-10 py-8 text-right">
                     <div className="flex justify-end gap-8 text-[11px] font-black uppercase tracking-widest italic">
                        <button 
                          onClick={() => { setSelectedCustomer(customer); setShowEditModal(true); }}
                          className="text-zinc-700 hover:text-pink-500 transition-colors"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => { setSelectedCustomer(customer); setShowDeleteModal(true); }}
                          className="text-zinc-700 hover:text-red-500 transition-colors"
                        >
                          Purge
                        </button>
                     </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* --- EDIT MODAL --- */}
      {showEditModal && selectedCustomer && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <form onSubmit={handleUpdate} className="bg-[#0a0a0c] border border-white/10 w-full max-w-sm rounded-[3rem] p-12 shadow-2xl">
            <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter mb-8">Modify Entity</h2>
            <div className="space-y-4 text-white">
                <input 
                  value={selectedCustomer.name} 
                  onChange={(e) => setSelectedCustomer({...selectedCustomer, name: e.target.value})}
                  placeholder="Full Name"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-xs focus:border-pink-500/50 outline-none transition-all"
                />
                <input 
                  value={selectedCustomer.email} 
                  onChange={(e) => setSelectedCustomer({...selectedCustomer, email: e.target.value})}
                  placeholder="Email Uplink"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-xs focus:border-pink-500/50 outline-none transition-all"
                />
                <input 
                  value={selectedCustomer.phone} 
                  onChange={(e) => setSelectedCustomer({...selectedCustomer, phone: e.target.value})}
                  placeholder="Phone"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-xs focus:border-pink-500/50 outline-none transition-all"
                />
            </div>
            <div className="flex gap-4 mt-10">
              <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 py-4 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase italic text-white">Abort</button>
              <button type="submit" className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-500 text-[10px] font-black uppercase italic shadow-lg shadow-pink-500/20 text-white">Commit</button>
            </div>
          </form>
        </div>
      )}

      {/* --- DELETE MODAL --- */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-[#0a0a0c] border border-white/10 w-full max-w-sm rounded-[3rem] p-12 shadow-2xl text-center">
            <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter mb-4">Confirm Purge</h2>
            <p className="text-[11px] text-zinc-500 font-bold uppercase tracking-widest mb-10 leading-relaxed">
              Permanently remove <span className="text-white italic">{selectedCustomer?.name}</span> from the ledger?
            </p>
            <div className="flex gap-4">
              <button onClick={() => setShowDeleteModal(false)} className="flex-1 py-4 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase italic text-white">Abort</button>
              <button onClick={handleDelete} className="flex-1 py-4 rounded-2xl bg-red-600 text-white text-[10px] font-black uppercase italic shadow-lg shadow-red-500/20">Purge</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}