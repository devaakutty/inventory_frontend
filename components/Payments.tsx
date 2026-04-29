"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/api";

export default function Payments() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPayments = async () => {
      setLoading(true);

      const res = await apiRequest("/payments");

      console.log("💳 PAYMENTS RESPONSE:", res); // 🔥 DEBUG

      if (!res.success) {
        setError(res.message || "Failed to load payments ❌");
        setPayments([]);
      } else {
        setPayments(res.data || []);
      }

      setLoading(false);
    };

    fetchPayments();
  }, []);

  // 🔄 LOADING
  if (loading) {
    return (
      <div className="text-white text-center mt-10">
        Loading payments...
      </div>
    );
  }

  // ❌ ERROR
  if (error) {
    return (
      <div className="text-red-400 text-center mt-10">
        {error}
      </div>
    );
  }

  // ✅ UI
  return (
    <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2rem] p-6 mt-6">
      <h2 className="text-xl font-bold mb-6 text-white">
        Payment History
      </h2>

      {payments.length === 0 ? (
        <p className="text-zinc-400 text-sm">
          No payments found
        </p>
      ) : (
        <div className="space-y-4">
        {payments.map((p, i) => {
        const isExpired =
            p.expiry_date && new Date(p.expiry_date) < new Date();

        return (
            <div
            key={i}
            className="border-b border-white/10 pb-4 space-y-2"
            >
            {/* 🔥 USER ACTION LINE */}
            <p className="text-sm text-purple-300 font-semibold">
                {p.name || "User"} ({p.role || "member"}) purchased {p.plan?.toUpperCase()} plan
            </p>

            {/* PLAN */}
            <p className="font-bold text-white">
                {p.plan?.toUpperCase()} PLAN
            </p>

            {/* DATES */}
            <p className="text-xs text-zinc-400">
                Purchased:{" "}
                {p.created_at
                ? new Date(p.created_at).toLocaleDateString()
                : "N/A"}
            </p>

            <p className="text-xs text-yellow-300">
                Expires:{" "}
                {p.expiry_date
                ? new Date(p.expiry_date).toLocaleDateString()
                : "N/A"}
            </p>

            {/* PAYMENT DETAILS */}
            <div className="flex gap-4 text-sm items-center mt-2">
                <span className="text-white font-semibold">
                ₹{p.amount}
                </span>

                <span className="uppercase text-zinc-300">
                {p.method}
                </span>

                <span
                className={`px-2 py-1 rounded-full text-[10px] ${
                    isExpired
                    ? "bg-red-500/20 text-red-400"
                    : "bg-green-500/20 text-green-400"
                }`}
                >
                {isExpired ? "Expired" : p.status}
                </span>
            </div>
            </div>
        );
        })}
        </div>
      )}
    </div>
  );
}