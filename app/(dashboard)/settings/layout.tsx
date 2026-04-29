"use client";

import { usePathname, useRouter } from "next/navigation";
import { User, Building2, ShieldCheck, Bell, Rocket, Save } from "lucide-react";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const tabs = [
    { id: "profile", label: "User Profile", path: "/settings/profile", icon: <User size={14}/> },
    { id: "org", label: "Organization", path: "/settings/org", icon: <Building2 size={14}/> },
    { id: "security", label: "Security", path: "/settings/security", icon: <ShieldCheck size={14}/> },
    { id: "notifs", label: "Notifications", path: "/settings/notifs", icon: <Bell size={14}/> },
    { id: "upgrade", label: "Upgrade", path: "/settings/upgrade", icon: <Rocket size={14}/> },
  ];

  return (
    <div className="h-full flex flex-col p-10 overflow-hidden bg-transparent text-white">

      {/* HEADER */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl font-black uppercase italic tracking-tighter">
            System Configuration
          </h1>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.4em] mt-1">
            Node Parameters & Security Protocol
          </p>
        </div>

        {/* <button className="flex items-center gap-2 bg-gradient-to-r from-pink-500 to-purple-500 px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest italic shadow-lg shadow-pink-500/20 active:scale-95 transition-all duration-300">
          <Save size={14} /> Commit Changes
        </button> */}
      </div>

      {/* TABS */}
      <div className="flex items-center gap-2 mb-6 bg-white/[0.03] p-1.5 rounded-2xl border border-white/5 w-fit">

        {tabs.map((tab) => {
          const active = pathname.startsWith(tab.path);

          return (
            <button
              key={tab.id}
              onClick={() => router.push(tab.path)}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase italic tracking-widest transition-all duration-300 ${
                active
                  ? "bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg shadow-pink-500/30 border border-white/10 scale-[1.03]"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}

      </div>

      {/* CONTENT (NO SCROLLBAR + SMOOTH SCROLL) */}
      <div className="flex-1 bg-white/[0.03] backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-12 overflow-y-auto no-scrollbar shadow-2xl scroll-smooth">
        {children}
      </div>

    </div>
  );
}