"use client";

import { useState, useEffect } from "react";
import { Rocket, CheckCircle2, Zap, ShieldCheck } from "lucide-react";
import { apiRequest } from "@/services/api";

export default function UpgradePage() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [currentPlanId, setCurrentPlanId] = useState("starter"); // Default
  const [loading, setLoading] = useState(true);

  const plans = [
    {
      id: "starter",
      name: "Starter",
      price: { monthly: 0, yearly: 0 },
      features: ["1 user entity", "10 products / month", "Basic telemetry", "20 ledger entries", "500 MB storage"],
      button: "Start Free",
      highlight: false,
    },
    {
      id: "pro",
      name: "Pro",
      price: { monthly: 499, yearly: 4999 },
      features: ["Up to 5 users", "Unlimited usage", "Advanced Analytics", "GST invoices & PDF", "5 GB storage"],
      button: "Upgrade Now",
      highlight: true,
    },
    {
      id: "business",
      name: "Business",
      price: { monthly: 999, yearly: 9999 },
      features: ["Up to 10 users", "Unlimited usage", "Full Automation", "AI Insights v4.2", "20 GB storage"],
      button: "Get Business",
      highlight: false,
    },
  ];

  useEffect(() => {
    const fetchUserPlan = async () => {
      setLoading(true);
      const res = await apiRequest("/auth/me");
      if (res.success && res.data.plan_id) {
        setCurrentPlanId(res.data.plan_id);
      }
      setLoading(false);
    };
    fetchUserPlan();
  }, []);

  return (
    <div className="max-w-6xl space-y-10 animate-in fade-in slide-in-from-top-4 duration-500 text-white pb-10">
      
      {/* HEADER & TOGGLE */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h3 className="text-2xl font-black uppercase italic tracking-tighter">System Scaling</h3>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.4em] mt-1">Upgrade Node Capacity & AI Core</p>
        </div>

        {/* BILLING TOGGLE */}
        <div className="flex bg-white/55 p-1 rounded-xl border border-white/10">
          <button 
            onClick={() => setBillingCycle("monthly")}
            className={`px-4 py-2 rounded-lg text-[9px] font-black uppercase transition-all ${billingCycle === "monthly" ? "bg-white text-black" : "text-zinc-500"}`}
          >
            Monthly
          </button>
          <button 
            onClick={() => setBillingCycle("yearly")}
            className={`px-4 py-2 rounded-lg text-[9px] font-black uppercase transition-all ${billingCycle === "yearly" ? "bg-white text-black" : "text-zinc-500"}`}
          >
            Yearly <span className="text-pink-500 ml-1">-20%</span>
          </button>
        </div>
      </div>

      {/* PLANS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isCurrent = currentPlanId === plan.id;
          
          return (
            <div 
              key={plan.id}
              className={`relative p-8 rounded-[2.5rem] border transition-all duration-500 flex flex-col ${
                plan.highlight 
                ? "bg-gradient-to-br from-pink-500/10 to-purple-500/10 border-pink-500/30 shadow-2xl shadow-pink-500/5" 
                : "bg-white/[0.03] border-white/10 hover:border-white/20"
              }`}
            >
              {isCurrent && (
                <div className="absolute top-5 right-5 flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 px-3 py-1 rounded-full">
                  <ShieldCheck size={10} className="text-green-500" />
                  <span className="text-[8px] font-black uppercase tracking-widest text-green-400">Current Plan</span>
                </div>
              )}

              <p className={`text-[10px] font-black uppercase tracking-widest mb-2 ${plan.highlight ? "text-pink-500" : "text-zinc-500"}`}>
                {plan.name}_Module
              </p>
              
              <div className="mb-8">
                <span className="text-4xl font-black italic">
                  ₹{billingCycle === "monthly" ? plan.price.monthly : plan.price.yearly}
                </span>
                <span className="text-zinc-500 text-[10px] font-bold uppercase ml-2 italic tracking-tighter">
                  / {billingCycle === "monthly" ? "Month" : "Year"}
                </span>
              </div>

              <ul className="space-y-4 flex-1 mb-10">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-[11px] font-medium text-zinc-400 italic">
                    <CheckCircle2 size={14} className={plan.highlight ? "text-pink-500" : "text-zinc-600"} />
                    {feature}
                  </li>
                ))}
              </ul>

              <button
                disabled={isCurrent}
                className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase italic tracking-widest transition-all ${
                  isCurrent 
                  ? "bg-white/5 border border-white/10 text-zinc-600 cursor-not-allowed" 
                  : plan.highlight 
                    ? "bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-xl shadow-pink-500/20 hover:scale-[1.02]" 
                    : "bg-white text-black hover:bg-zinc-200"
                }`}
              >
                {isCurrent ? "Active Node" : plan.button}
              </button>
            </div>
          );
        })}
      </div>

      {/* FOOTER INFO */}
      <div className="flex items-center justify-center gap-4 py-10 opacity-30">
        <Zap size={14} className="text-pink-500" />
        <p className="text-[9px] font-black uppercase tracking-[0.4em]">Enterprise Grade Encryption Active</p>
        <Zap size={14} className="text-pink-500" />
      </div>

    </div>
  );
}