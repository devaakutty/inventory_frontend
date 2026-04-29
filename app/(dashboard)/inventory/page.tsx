"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/api"; // Adjust this path to where your apiRequest file is
import { Download, Plus } from "lucide-react"; // Import logos

type InventoryItem = {
  id: number;
  name: string;
  quantity: number;
  price: number;
};

export default function InventoryPage() {
  const [data, setData] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    product_id: "",
    quantity: "",
    description: "",
    status: "ACTIVE",
    type: "IN",
  });

  // ✅ FETCH DATA USING apiRequest
  const fetchData = async () => {
    setLoading(true);
    const result = await apiRequest("/inventory");
    if (result.success) {
      setData(result.data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ✅ ADD INVENTORY USING apiRequest
  const handleAdd = async () => {
    if (!form.product_id || !form.quantity) return alert("Fill Product ID and Quantity");

    const result = await apiRequest("/inventory", "POST", {
      product_id: Number(form.product_id),
      quantity: Number(form.quantity),
      description: form.description,
      status: form.status,
      type: form.type,
    });

    if (result.success) {
      setForm({ product_id: "", quantity: "", description: "", status: "ACTIVE", type: "IN" });
      setShowModal(false);
      fetchData();
    } else {
      alert(result.message);
    }
  };

  // ✅ DOWNLOAD PDF (Keeping direct fetch for Blob handling)
  const handleDownload = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/inventory/download/inventory", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "inventory.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (error) {
      console.error("Download error:", error);
    }
  };

  const filteredData = data.filter((item) =>
    item.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-10 min-h-screen bg-transparent text-white">
      {/* HEADER */}
      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-4xl font-black uppercase italic">Inventory Ledger</h1>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Stock system</p>
        </div>

        <div className="flex gap-3">
          {/* DOWNLOAD BUTTON WITH LOGO */}
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-[10px] font-bold uppercase hover:bg-white/10 transition-all active:scale-95"
          >
            <Download size={14} /> 
            {/* <span>Download</span> */}
          </button>

          {/* ADD BUTTON WITH LOGO */}
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-pink-500 to-purple-500 px-8 py-3 rounded-xl text-[10px] font-bold uppercase shadow-lg shadow-pink-500/20 hover:opacity-90 transition-all active:scale-95"
          >
            <Plus size={16} strokeWidth={3} />
            {/* <span>Add Item</span> */}
          </button>
        </div>
      </div>

      {/* SEARCH */}
      <div className="bg-white/[0.03] backdrop-blur-3xl border border-white/10 p-4 rounded-xl mb-6">
        <input
          placeholder="Search products..."
          className="bg-transparent w-full outline-none text-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* TABLE */}
      <div className="bg-white/[0.03] backdrop-blur-3xl border border-white/10 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="text-[10px] uppercase tracking-wider text-zinc-500 border-b border-white/5">
              <th className="p-5 text-left font-medium">Name</th>
              <th className="p-5 text-left font-medium">Qty</th>
              <th className="p-5 text-left font-medium">Price</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {loading ? (
              <tr><td colSpan={3} className="text-center p-20 text-zinc-500">Loading...</td></tr>
            ) : filteredData.length === 0 ? (
              <tr><td colSpan={3} className="text-center p-20 text-zinc-500">No inventory found</td></tr>
            ) : (
              filteredData.map((item) => (
                <tr key={item.id} className="hover:bg-white/5 border-b border-white/[0.02] last:border-0 transition-colors">
                  <td className="p-5">{item.name}</td>
                  <td className="p-5 text-zinc-400">{item.quantity}</td>
                  <td className="p-5 text-pink-400 font-mono">₹{item.price}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm z-50">
          <div className="bg-[#0a0a0c] p-8 rounded-2xl w-full max-w-sm border border-white/10 shadow-2xl">
            <h2 className="text-xl font-bold mb-6">Manage Stock</h2>
            
            <div className="space-y-4">
              <input
                placeholder="Product ID"
                value={form.product_id}
                className="w-full p-3 bg-white/5 border border-white/10 rounded-lg outline-none"
                onChange={(e) => setForm({ ...form, product_id: e.target.value })}
              />
              <input
                type="number"
                placeholder="Quantity"
                value={form.quantity}
                className="w-full p-3 bg-white/5 border border-white/10 rounded-lg outline-none"
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
              <input
                placeholder="Description"
                value={form.description}
                className="w-full p-3 bg-white/5 border border-white/10 rounded-lg outline-none"
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              <select
                value={form.type}
                className="w-full p-3 bg-[#1a1a1c] border border-white/10 rounded-lg outline-none"
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="IN">Stock IN (+)</option>
                <option value="OUT">Stock OUT (-)</option>
              </select>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 bg-white/5 py-3 rounded-lg hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                className="flex-1 bg-gradient-to-r from-pink-500 to-purple-500 py-3 rounded-lg font-bold"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}