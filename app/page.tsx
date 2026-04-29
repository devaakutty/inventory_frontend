"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/api";
import { Check } from "lucide-react";

export default function Home() {
  const [isYearly, setIsYearly] = useState(false);
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  fetchPlans();
}, []);

const fetchPlans = async () => {
  try {
    const res = await apiRequest("/plans");

    const order = ["starter", "pro", "business"];

    const sorted = (res.data || [])
      .map((p: any) => ({
        ...p,
        highlight: p.id === "pro",
        button:
          p.id === "starter"
            ? "Start Free"
            : p.id === "pro"
            ? "Upgrade Now"
            : "Get Business",
      }))
      .sort(
        (a: any, b: any) =>
          order.indexOf(a.id) - order.indexOf(b.id)
      );

    setPlans(sorted);
  } catch (err) {
    console.error("Plans load error", err);
  }
};

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] text-white flex flex-col">

      {/* HEADER */}
      <nav className="px-8 py-6 flex items-center justify-between">
        <h1 className="text-xl font-black italic">🚀 MyInventory</h1>

        <div className="flex gap-3">
          <button
            onClick={() => (window.location.href = "/admin")}
            className="px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest 
            bg-gradient-to-r from-pink-500 to-purple-500 text-white 
            shadow-lg shadow-pink-500/30 hover:scale-105 transition-all"
          >
            Admin
          </button>

          <button
            onClick={() => (window.location.href = "/login")}
            className="px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest 
            bg-white/10 border border-white/20 hover:bg-white/20 backdrop-blur-md transition-all"
          >
            Login
          </button>
        </div>
      </nav>

      {/* MAIN */}
      <main className="flex-1 flex flex-col items-center pt-10 px-6">

        {/* TITLE */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black italic">
            Precision Pricing
          </h1>

          <p className="text-xs text-zinc-400 mt-2 uppercase tracking-widest">
            Scalable Infrastructure for your Inventory Hub
          </p>
        </div>

        {/* TOGGLE */}
        <div className="mb-10 flex bg-white/10 backdrop-blur-2xl p-1 rounded-xl border border-white/20">
          <button
            onClick={() => setIsYearly(false)}
            className={`px-6 py-2 rounded-lg text-xs font-bold ${
              !isYearly ? "bg-gradient-to-r from-pink-500 to-purple-500" : ""
            }`}
          >
            Monthly
          </button>

          <button
            onClick={() => setIsYearly(true)}
            className={`px-6 py-2 rounded-lg text-xs font-bold ${
              isYearly ? "bg-gradient-to-r from-pink-500 to-purple-500" : ""
            }`}
          >
            Yearly
          </button>
        </div>

        {/* CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 w-full max-w-6xl">

          {plans.map((plan, idx) => {
            const price = isYearly
              ? plan.yearly_price
              : plan.monthly_price;

            return (
              <div
                key={plan.id}
                className={`relative flex flex-col p-8 rounded-3xl 
                bg-white/10 backdrop-blur-2xl border border-white/20
                hover:bg-white/15 hover:border-white/30 transition-all
                ${
                  plan.highlight
                    ? "shadow-[0_0_60px_rgba(236,72,153,0.3)]"
                    : ""
                }`}
              >

                {/* TOP GLOW LINE */}
                <div className="absolute top-0 left-6 right-6 h-[2px] 
                  bg-gradient-to-r from-pink-500 to-purple-500 
                  shadow-[0_0_20px_rgba(236,72,153,0.7)]" />

                {/* TITLE */}
                <h2 className="text-sm font-bold uppercase text-pink-400">
                  {plan.name}
                </h2>

                {/* PRICE */}
                <div className="mt-4 mb-6">
                  <p className="text-4xl font-black">₹{price}</p>
                  <span className="text-xs text-zinc-400">
                    per {isYearly ? "year" : "month"}
                  </span>
                </div>

                {/* FEATURES */}
                <ul className="space-y-3 flex-1">
                  {/* {plan.features.map((f: string, i: number) => ( */}
                  {(isYearly
                    ? plan.features?.yearly
                    : plan.features?.monthly
                  )?.map((f: string, i: number) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-pink-400" />
                      {f}
                    </li>
                  ))}
                </ul>

                {/* BUTTON */}
                <button
                  onClick={() => {
                    const token = localStorage.getItem("token");

                    if (token) {
                      window.location.href = "/admin";
                    } else {
                      window.location.href = `/register?plan=${plan.id}`;
                    }
                  }}
                  className={`mt-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest
                  ${
                    plan.highlight
                      ? "bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg shadow-pink-500/30"
                      : "bg-white/10 border border-white/20"
                  }`}
                >
                  {plan.button}
                </button>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}