"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/services/api";

export default function NewProductPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    price: "",
    stock: "",
    category_id: ""
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);

    const res = await apiRequest("/products", "POST", {
      name: form.name,
      price: Number(form.price),
      stock: Number(form.stock),
      category_id: form.category_id || null
    });

    if (res.success) {
      router.push("/products");
    }

    setLoading(false);
  };

  return (
    <div className="h-full w-full text-white px-8 py-8 overflow-y-auto no-scrollbar">

      {/* HEADER */}
      <div className="mb-10">
        <h1 className="text-3xl font-black italic tracking-tight bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
          Add New Product
        </h1>
        <p className="text-xs text-zinc-400 uppercase tracking-widest mt-1">
          Create inventory item
        </p>
      </div>

      {/* FORM CARD */}
      <div className="max-w-xl bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] p-8 shadow-2xl">

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* NAME */}
          <div>
            <label className="text-[10px] text-zinc-400 uppercase tracking-widest">
              Product Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full mt-2 bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-sm focus:border-pink-500/50 outline-none placeholder:text-zinc-500"
              placeholder="Enter product name"
            />
          </div>

          {/* PRICE */}
          <div>
            <label className="text-[10px] text-zinc-400 uppercase tracking-widest">
              Price
            </label>
            <input
              type="number"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full mt-2 bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-sm focus:border-pink-500/50 outline-none placeholder:text-zinc-500"
              placeholder="₹ 0.00"
            />
          </div>

          {/* STOCK */}
          <div>
            <label className="text-[10px] text-zinc-400 uppercase tracking-widest">
              Stock
            </label>
            <input
              type="number"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="w-full mt-2 bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-sm focus:border-pink-500/50 outline-none placeholder:text-zinc-500"
              placeholder="0"
            />
          </div>

          {/* CATEGORY */}
          <div>
            <label className="text-[10px] text-zinc-400 uppercase tracking-widest">
              Category (optional)
            </label>
            <input
              type="text"
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              className="w-full mt-2 bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-sm focus:border-pink-500/50 outline-none placeholder:text-zinc-500"
              placeholder="Category ID"
            />
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-500 py-3 rounded-2xl text-sm font-black uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-pink-500/30"
          >
            {loading ? "Creating..." : "Create Product"}
          </button>

        </form>
      </div>
    </div>
  );
}