"use client";

import { useEffect, useState, useCallback } from "react";
import { apiRequest } from "@/services/api";
import { Check, Edit3, Save, Zap, Crown, Rocket, X } from "lucide-react";

type Plan = {
  id: string;
  name: string;
  monthly_price: number;
  yearly_price: number;
  // features: string[];
  features: {
  monthly: string[];
  yearly: string[];
}
};

export default function Plans() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [editId, setEditId] = useState<string | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [showOffer, setShowOffer] = useState(false);

  
  const [toast, setToast] = useState<{
  message: string;
  type: "success" | "error";
  } | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };
  // const [savingId, setSavingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);

  const fetchPlans = useCallback(async () => {
    try {
      const res = await apiRequest("/plans");
      const order = ["starter", "pro", "business"];
      const sorted = (res.data || []).sort(
        (a: any, b: any) => order.indexOf(a.id) - order.indexOf(b.id)
      );
      setPlans(sorted);
    } catch (err) {
      console.error("Fetch plans error", err);
    } finally {
      setLoading(false);
    }
  }, []);

  
  const fetchUser = async () => {
    const res = await apiRequest("/auth/me");
    setUserRole(res.user?.role);
  };

  useEffect(() => {
    fetchPlans();
    fetchUser();
  }, [fetchPlans]);

  const updateField = (id: string, field: string, value: any) => {
    setPlans((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const savePlan = async (plan: Plan) => {
    try {
      setSavingId(plan.id);

      await apiRequest(`/plans/${plan.id}`, "PUT", {
        name: plan.name,
        monthly_price: plan.monthly_price,
        yearly_price: plan.yearly_price,
        features: plan.features,
      });

      // alert("Plan updated ✅");
      showToast("Plan updated successfully ✅", "success");
      setEditId(null);
      fetchPlans();
    } catch (err) {
      console.error(err);
      // alert("Update failed ❌");
      showToast("Update failed ❌", "error");
    } finally {
      setSavingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20 animate-pulse">
        <p className="text-zinc-500 font-mono uppercase tracking-[0.3em]">Syncing_Tiers...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-2">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
        <div>
          <h2 className="text-4xl font-black text-white tracking-tighter uppercase">
            Plans & <span className="bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">Pricing</span>
          </h2>
          <p className="text-zinc-500 text-sm mt-1">Scale your organization with our flexible tiers.</p>
        </div>

        {/* MODERN TOGGLE */}
        <div className="flex bg-white/5 border border-white/10 rounded-2xl p-1.5 backdrop-blur-xl">
          <button
            onClick={() => setBilling("monthly")}
            className={`px-6 py-2 text-xs font-black rounded-xl transition-all ${
              billing === "monthly"
                ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            MONTHLY
          </button>
          <button
            onClick={() => setBilling("yearly")}
            className={`px-6 py-2 text-xs font-black rounded-xl transition-all ${
              billing === "yearly"
                ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            YEARLY
          </button>
        </div>
      </div>
      {toast && (
        <div className={`fixed top-5 right-5 px-6 py-3 rounded-xl text-sm font-bold shadow-lg z-50 transition-all
          ${toast.type === "success" ? "bg-green-500 text-white" : "bg-red-500 text-white"}
        `}>
          {toast.message}
        </div>
      )}

      {/* PLANS GRID */}
      <div className="grid md:grid-cols-3 gap-8">
        {plans.map((plan) => {
          const isEdit = editId === plan.id;
          const isPro = plan.id === "pro";
          const monthlyTotal = plan.monthly_price * 12;

          const yearlyPrice = plan.yearly_price;

          const discount =
            monthlyTotal > 0
              ? Math.round(((monthlyTotal - yearlyPrice) / monthlyTotal) * 100)
              : 0;

          return (
            <div
              key={plan.id}
              className={`relative group p-8 rounded-[2.5rem] border transition-all duration-500 ${
                isPro 
                ? "bg-white/[0.08] border-pink-500/40 shadow-[0_0_40px_rgba(236,72,153,0.1)] scale-105 z-10" 
                : "bg-white/5 border-white/10 hover:border-white/20 shadow-2xl"
              }`}
            >
              {isPro && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-[10px] font-black px-4 py-1 rounded-full shadow-xl uppercase tracking-widest">
                  Recommended
                </div>
              )}

              {/* ICON & NAME */}
              <div className="flex items-center gap-4 mb-6">
                <div className={`p-3 rounded-2xl ${isPro ? 'bg-pink-500' : 'bg-white/10'}`}>
                   {plan.id === "starter" && <Rocket className="w-5 h-5 text-white" />}
                   {plan.id === "pro" && <Zap className="w-5 h-5 text-white" />}
                   {plan.id === "business" && <Crown className="w-5 h-5 text-white" />}
                </div>
                {/* {billing === "yearly" && discount > 0 && (
                  <div className="mt-2 inline-block bg-green-500/20 text-green-400 text-[10px] font-bold px-2 py-1 rounded-full">
                    🔥 Save {discount}%
                  </div>
                )} */}
              </div>
              {/* PRICE SECTION */}
              <div className="mb-8">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-white">
                    ₹{billing === "monthly" ? plan.monthly_price : plan.yearly_price}
                  </span>
                  <span className="text-zinc-500 text-sm font-medium">/{billing === "monthly" ? 'mo' : 'yr'}</span>
                {billing === "yearly" && discount > 0 && (
                  <div className="mt-2 inline-block bg-green-500/20 text-green-400 text-[10px] font-bold px-3 py-1 rounded-full">
                    🔥 Save {discount}%
                  </div>
                )}
                </div>
                {isEdit && (
                  <div className="mt-3 space-y-2">
                    <label className="text-[10px] text-zinc-500 font-bold uppercase block">Update {billing} Price</label>
                    <input
                      type="number"
                      value={billing === "monthly" ? plan.monthly_price : plan.yearly_price}
                      onChange={(e) =>
                        updateField(
                          plan.id,
                          billing === "monthly" ? "monthly_price" : "yearly_price",
                          Number(e.target.value)
                        )
                      }
                      className="bg-black/40 border border-white/10 text-white p-2 w-full rounded-xl text-sm outline-none focus:border-pink-500 transition-all"
                    />
                  </div>
                )}
              </div>

              {/* FEATURES LIST */}
              <div className="mb-10 min-h-[160px]">
                <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest mb-4">Features Included</p>
                {isEdit ? (
                  <textarea
                    // value={plan.features.join("\n")}
                    value={
                      billing === "monthly"
                        ? plan.features?.monthly?.join("\n")
                        : plan.features?.yearly?.join("\n")
                    }

                    onChange={(e) =>
                      updateField(plan.id, "features", {
                        ...plan.features,
                        [billing]: e.target.value
                          .split("\n")
                          .map(f => f.trim())
                          .filter(f => f !== "")
                      })
                    }
                    className="bg-black/40 border border-white/10 text-zinc-300 p-3 w-full rounded-xl text-xs h-32 outline-none focus:border-pink-500 transition-all"
                    placeholder="Enter one feature per line"
                  />
                ) : (
                  <ul className="space-y-3">
                    {(
                      billing === "monthly"
                        ? plan.features?.monthly || []
                        : plan.features?.yearly || []
                    ).map((f, i) => {
                      const isExtra =
                        billing === "yearly" &&
                        !(plan.features?.monthly || []).includes(f);
                      return (
                        <li key={i} className="flex items-start gap-3 text-sm text-zinc-400 group-hover:text-zinc-200 transition-colors">
                          <Check className={`w-4 h-4 mt-0.5 shrink-0 ${isPro ? 'text-pink-500' : 'text-zinc-600'}`} />
                          <span className={isExtra ? "text-zinc-400 group-hover:text-zinc-200 transition-colors font-semibold" : ""}>
                            {f}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {isEdit && (
              <input
                value={plan.id}
                onChange={(e) => updateField(plan.id, "id", e.target.value)}
                className="..."
              />
            )}

              {/* ACTION BUTTON */}
              {userRole === "admin" ? (
                <div className="flex gap-2">
                   {isEdit && (
                     <button 
                      //  onClick={() => setEditId(null)} 
                      onClick={() => {
                        setEditId(null);
                        fetchPlans(); // restore original values
                      }}
                       className="p-3 bg-white/5 border border-white/10 rounded-2xl text-white hover:bg-red-500/20 transition-all"
                     >
                       <X className="w-4 h-4" />
                     </button>
                   )}
                    <button
                      disabled={savingId === plan.id}
                      onClick={() => (isEdit ? savePlan(plan) : setEditId(plan.id))}
                      className={`flex-1 py-4 bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl text-[10px] font-black tracking-[0.2em] text-white uppercase shadow-lg shadow-pink-500/20 transition-all flex items-center justify-center gap-2 ${
                        savingId === plan.id ? "opacity-50 cursor-not-allowed" : "active:scale-95"
                      }`}
                      >
                        {isEdit ? (
                          savingId === plan.id ? (
                            "Saving..."
                          ) : (
                            <>
                              <Save className="w-4 h-4" />
                              SAVE CHANGES
                            </>
                          )
                        ) : (
                          <>
                            <Edit3 className="w-4 h-4" />
                            EDIT PLAN
                          </>
                        )}
                      </button>
                </div>
              ) : (
                <button className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-xs font-black text-zinc-500 uppercase cursor-not-allowed">
                  GET STARTED
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* GLOBAL SCROLLBAR HIDER */}
      <style jsx global>{`
        *::-webkit-scrollbar {
          display: none !important;
        }
        * {
          scrollbar-width: none !important;
          -ms-overflow-style: none !important;
        }
      `}</style>
    </div>
  );
}