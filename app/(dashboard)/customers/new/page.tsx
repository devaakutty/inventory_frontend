"use client";

import { useState, useEffect } from "react";
import { apiRequest } from "@/services/api";
import { useRouter } from "next/navigation";

export default function NewCustomerPage() {
  const router = useRouter();

  // ✅ FIX HYDRATION
  const [mounted, setMounted] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  // 🚨 Prevent SSR mismatch
  if (!mounted) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const res = await apiRequest("/customers", "POST", formData);

      if (res.success) {
        router.push("/dashboard/customers");
      } else {
        setError(res.message || "INITIALIZATION_CRITICAL_FAILURE");
        setLoading(false);
      }
    } catch (err) {
      setError("UPLINK_TIMEOUT: NETWORK_REJECTED");
      setLoading(false);
    }
  };

return (
  <div className="h-full flex flex-col p-10 bg-transparent">

    {/* HEADER */}
    <div className="mb-10">
      <h1 className="text-4xl font-black text-white uppercase italic tracking-tighter">
        Initialize Customer
      </h1>
      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.4em] mt-1">
        Register new entity node
      </p>
    </div>

    {/* FORM CONTAINER (MATCH TABLE STYLE) */}
    <div className="flex-1 flex items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl bg-[#0a0a0c]/30 backdrop-blur-xl border border-white/10 rounded-[3rem] p-12 shadow-2xl"
      >
        <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter mb-8">
          Entity Initialization
        </h2>

        {/* ERROR */}
        {error && (
          <div className="mb-6 text-red-400 text-[10px] font-black uppercase tracking-widest">
            {error}
          </div>
        )}

        <div className="space-y-5">
          <input
            required
            placeholder="LEGAL_NAME"
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-xs text-white focus:border-pink-500/50 outline-none transition-all"
            onChange={(e) =>
              setFormData({ ...formData, name: e.target.value })
            }
          />

          <input
            required
            type="email"
            placeholder="UPLINK_EMAIL"
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-xs text-white focus:border-pink-500/50 outline-none transition-all"
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
          />

          <input
            placeholder="COMM_PHONE"
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-xs text-white focus:border-pink-500/50 outline-none transition-all"
            onChange={(e) =>
              setFormData({ ...formData, phone: e.target.value })
            }
          />

          <textarea
            placeholder="PHYSICAL_LOCATION"
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-xs text-white focus:border-pink-500/50 outline-none transition-all"
            onChange={(e) =>
              setFormData({ ...formData, address: e.target.value })
            }
          />
        </div>

        <div className="flex gap-4 mt-10">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex-1 py-4 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase italic text-white"
          >
            Abort
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-500 text-[10px] font-black uppercase italic shadow-lg shadow-pink-500/20 text-white"
          >
            {loading ? "INITIALIZING..." : "Deploy Node"}
          </button>
        </div>
      </form>
    </div>
  </div>
);
}