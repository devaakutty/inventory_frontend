"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import { useState } from "react";
import { apiRequest } from "@/services/api";
import Link from "next/link";

const PLAN_DATA: Record<string, { name: string; price: string }> = {
  starter: { name: "Starter", price: "₹0" },
  pro: { name: "Pro", price: "₹499" },
  business: { name: "Business", price: "₹999" },
};

function RegisterForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const planId = searchParams.get("plan") || "starter";
  const plan = PLAN_DATA[planId] || PLAN_DATA.starter;

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);  

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log("Sending plan:", planId);

    const res = await apiRequest("/auth/register", "POST", {
      name,
      email,
      password,
      plan: planId, // 🔥 THIS FIXES YOUR ISSUE
    });

    // if (res.success) {
    //   setIsError(false);
    //   setMessage("Registered successfully ✅");

    //   setTimeout(() => {
    //     router.push("/login");
    //   }, 1500);

      if (res.success) {
    setIsError(false);
    setMessage("Registered successfully ✅");

      setTimeout(() => {
        if (planId === "starter") {
          router.push("/dashboard"); // ✅ free → dashboard
        } else {
          router.push(`/payment?plan=${planId}`); // ✅ paid → payment
        }
      }, 1500);

    } else {
      setIsError(true);
      setMessage(res.message || "Something went wrong ❌");
    }
  };

  return (
    <div className="h-screen w-full bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] text-white flex items-center justify-center px-4 overflow-hidden relative">

      {/* --- BACK BUTTON --- */}
      <button 
        onClick={() => router.back()} // Or router.push('/pricing')
        className="absolute top-8 left-8 z-50 flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md hover:bg-white/10 transition-all group"
      >
        <svg 
          width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" 
          className="group-hover:-translate-x-1 transition-transform"
        >
          <path d="M19 12H5M12 19l-7-7 7-7"/>
        </svg>
        <span className="text-[10px] font-black uppercase tracking-[0.2em] italic">Back to Plans</span>
      </button>



      {/* --- AMBIENT BRAND GLOWS --- */}
      <div className="absolute top-[-10%] right-[-10%] w-[400px] h-[400px] bg-pink-500/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-purple-500/20 blur-[120px] rounded-full pointer-events-none" />

      {/* --- GLASS CARD --- */}
      <div className="w-full max-w-sm bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] p-8 relative z-10 shadow-2xl">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="inline-block px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[7px] font-black uppercase tracking-[0.2em] text-pink-400 mb-4">
            Security Protocol Active
          </div>
            {message && (
              <div className="mb-4 w-full">
                <div
                  className={`text-center text-xs font-bold px-4 py-3 rounded-xl border backdrop-blur-md
                  ${
                    isError
                      ? "bg-red-500/10 border-red-500/30 text-red-400"
                      : "bg-green-500/10 border-green-500/30 text-green-400"
                  }`}
                >
                  {message}
                </div>
              </div>
            )}

          <h1 className="text-2xl font-black uppercase italic tracking-tighter bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
            Create Account
          </h1>

          <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-[0.3em] mt-1">
            Deva Terminal Uplink
          </p>
        </div>

        {/* Plan Display */}
        <div className="mb-6 p-4 bg-white/5 border border-white/10 rounded-2xl flex justify-between items-center group">
          <div>
            <p className="text-[7px] text-zinc-500 font-black uppercase tracking-widest">
              Selected Protocol
            </p>
            <p className="text-sm font-black italic uppercase bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
              {plan.name} Node
            </p>
          </div>

          <div className="text-right">
            <p className="text-[7px] text-zinc-500 font-black uppercase tracking-widest">
              Price
            </p>
            <p className="text-xs font-black text-white">
              {plan.price}
            </p>
          </div>
        </div>

        {/* Form Fields */}
        {/* <form className="space-y-4"> */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Entity Name"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-[11px] focus:border-pink-500/50 outline-none placeholder:text-zinc-500 transition-all font-medium"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            type="email"
            placeholder="Communication Uplink (Email)"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-[11px] focus:border-pink-500/50 outline-none placeholder:text-zinc-500 transition-all font-medium"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Access Key (Password)"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-[11px] focus:border-pink-500/50 outline-none placeholder:text-zinc-500 transition-all font-medium"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-pink-500 to-purple-500 py-4 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] italic hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-pink-500/30 mt-2"
          >
            Initialize Deployment
          </button>
        </form>

        {/* Footer Link */}
        <p className="text-center mt-8 text-[9px] font-bold text-zinc-400 uppercase tracking-widest">
          Already Verified?{" "}
          <Link href="/login" className="text-pink-400 hover:text-pink-300 transition-colors">
            Sync Terminal
          </Link>
        </p>
      </div>

      {/* {message && (
      <div
        className={`mb-4 text-center text-xs font-bold px-4 py-3 rounded-xl border backdrop-blur-md
        ${
          isError
            ? "bg-red-500/10 border-red-500/30 text-red-400"
            : "bg-green-500/10 border-green-500/30 text-green-400"
        }`}
      >
        {message}
      </div>
        )} */}
      {/* Background Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] blend-overlay" />
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="h-screen w-full flex items-center justify-center bg-[#1e1b4b] text-pink-400 font-black italic animate-pulse uppercase tracking-[0.3em]">
          Booting Terminal...
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}