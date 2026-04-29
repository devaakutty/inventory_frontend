"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/api";
import { useRouter } from "next/navigation";

export default function ProductListPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  /* --- POPUP STATES --- */
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [notification, setNotification] = useState<{msg: string, type: 'pos' | 'neg'} | null>(null);

  const fetchProducts = async () => {
  const res = await apiRequest("/products");
  if (res.success) {
    setProducts(res.data);
  }
  };

  useEffect(() => { fetchProducts(); }, []);

  const notify = (msg: string, type: 'pos' | 'neg') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleDelete = async () => {
    if (!selectedProduct) return;

    const res = await apiRequest(`/products/${selectedProduct.id}`, "DELETE");

    if (res.success) {
      notify("DATA_PURGE_SUCCESSFUL", "pos");

      // ✅ instant UI update
      setProducts(prev => prev.filter(p => p.id !== selectedProduct.id));
    } else {
      notify("ERROR", "neg");
    }

    setShowDeleteModal(false);
    setSelectedProduct(null);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      name: selectedProduct.name,
      price: Number(selectedProduct.price),
      stock: Number(selectedProduct.stock),
    };

    const res = await apiRequest(`/products/${selectedProduct.id}`, "PUT", payload);

    if (res.success) {
      notify("NODE_UPDATE_SUCCESSFUL", "pos");

      // ✅ Update UI instantly
      setProducts(prev =>
        prev.map(p => p.id === selectedProduct.id ? { ...p, ...payload } : p)
      );

      setShowEditModal(false);
      setSelectedProduct(null);
    } else {
      notify("ERROR: UPDATE_FAILED", "neg");
    }
  };

  return (
    <div className="h-full flex flex-col p-8 no-scrollbar overflow-hidden bg-transparent relative">
      
      {/* --- FLOATING NOTIFICATION --- */}
      {notification && (
        <div className={`fixed top-10 right-10 z-[100] px-6 py-4 rounded-2xl border backdrop-blur-xl animate-in fade-in slide-in-from-right-10 duration-500 ${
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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-black text-white uppercase italic tracking-tighter">Asset Ledger</h1>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.3em] mt-1">Registry of physical inventory nodes</p>
        </div>
        <button 
          // onClick={() => router.push('/products/new')}
            onClick={() => router.push('/products/new')}
          className="bg-gradient-to-r from-pink-500 to-purple-500 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest italic hover:scale-105 transition-all shadow-lg shadow-pink-500/20"
        >
          + Initialize Asset
        </button>
      </div>

      {/* --- TABLE --- */}
      <div className="flex-1 overflow-y-auto no-scrollbar rounded-[2rem] border border-white/10 bg-white/5 backdrop-blur-2xl">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-[#0a0a0c] z-20">
            <tr className="border-b border-white/10">
              <th className="px-8 py-5 text-[9px] font-black text-zinc-500 uppercase tracking-[0.2em]">Status</th>
              <th className="px-8 py-5 text-[9px] font-black text-zinc-500 uppercase tracking-[0.2em]">Identifier</th>
              <th className="px-8 py-5 text-[9px] font-black text-zinc-500 uppercase tracking-[0.2em]">Valuation</th>
              <th className="px-8 py-5 text-[9px] font-black text-zinc-500 uppercase tracking-[0.2em]">Quantity</th>
              <th className="px-8 py-5 text-[9px] font-black text-zinc-500 uppercase tracking-[0.2em] text-right">Operational</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {products.map((product: any) => (
              <tr key={product.id} className="group hover:bg-white/[0.02] transition-colors">
                <td className="px-8 py-6">
                  <div className={`w-2 h-2 rounded-full ${product.stock > 5 ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-red-500 shadow-[0_0_8px_#ef4444] animate-pulse'}`} />
                </td>
                <td className="px-8 py-6">
                  <p className="text-sm font-black text-white italic uppercase">{product.name}</p>
                  <p className="text-[8px] text-zinc-500 font-bold tracking-widest">ID: {product.sku || product.id}</p>
                </td>
                <td className="px-8 py-6 text-sm font-black italic">₹{product.price}</td>
                <td className="px-8 py-6 text-xs font-black text-zinc-400">{product.stock} Units</td>
                <td className="px-8 py-6 text-right">
                   <div className="flex justify-end gap-6 text-[10px] font-black uppercase tracking-widest italic">
                      <button 
                        onClick={() => { setSelectedProduct(product); setShowEditModal(true); }}
                        className="text-zinc-700 hover:text-pink-500 transition-colors"
                      >
                        EDIT
                      </button>
                      <button 
                        onClick={() => { setSelectedProduct(product); setShowDeleteModal(true); }}
                        className="text-zinc-700 hover:text-red-500 transition-colors"
                      >
                        PURGE
                      </button>
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- EDIT POPUP MODAL --- */}
      {showEditModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form onSubmit={handleUpdate} className="bg-[#0a0a0c] border border-white/10 w-full max-w-sm rounded-[2.5rem] p-10 shadow-2xl">
            <h2 className="text-xl font-black text-white uppercase italic tracking-tighter mb-6">Modify Node</h2>
            <div className="space-y-4">
              <div>
                <label className="text-[8px] font-black text-zinc-500 uppercase ml-2">Label</label>
                <input 
                  value={selectedProduct.name} 
                  onChange={(e) => setSelectedProduct({...selectedProduct, name: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs focus:border-pink-500/50 outline-none"
                />
              </div>
              <div>
                <label className="text-[8px] font-black text-zinc-500 uppercase ml-2">Valuation (₹)</label>
                <input 
                  value={selectedProduct.price} 
                  onChange={(e) => setSelectedProduct({...selectedProduct, price: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs focus:border-pink-500/50 outline-none"
                />
              </div>
              <div>
                <label className="text-[8px] font-black text-zinc-500 uppercase ml-2">Quantity</label>
                <input 
                  value={selectedProduct.stock} 
                  onChange={(e) => setSelectedProduct({...selectedProduct, stock: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs focus:border-pink-500/50 outline-none"
                />
              </div>
            </div>
            <div className="flex gap-4 mt-8">
              <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 py-4 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black uppercase italic">Abort</button>
              <button type="submit" className="flex-1 py-4 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 text-[10px] font-black uppercase italic shadow-lg shadow-pink-500/20">Commit</button>
            </div>
          </form>
        </div>
      )}

      {/* --- DELETE POPUP MODAL --- */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#0a0a0c] border border-white/10 w-full max-w-sm rounded-[2.5rem] p-10 shadow-2xl text-center">
            <h2 className="text-xl font-black text-white uppercase italic tracking-tighter mb-2">Confirm Purge</h2>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-8">
              Permanently delete <span className="text-white">{selectedProduct?.name}</span>?
            </p>
            <div className="flex gap-4">
              <button onClick={() => setShowDeleteModal(false)} className="flex-1 py-4 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black uppercase italic">Abort</button>
              <button onClick={handleDelete} className="flex-1 py-4 rounded-xl bg-red-500 text-white text-[10px] font-black uppercase italic shadow-lg shadow-red-500/20">Purge</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}