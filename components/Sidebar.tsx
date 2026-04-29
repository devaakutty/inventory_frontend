"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isHovered, setIsHovered] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  // ✅ SAAS STRUCTURE (Matches your Roadmap)
  const navSections = [
    {
      group: "Main",
      items: [
        { label: "Overview", path: "/dashboard", icon: <HomeIcon /> },
      ],
    },
    {
      group: "Management",
      items: [
        { label: "Products", path: "/products", icon: <BoxIcon /> },
        { label: "Inventory", path: "/inventory", icon: <FolderIcon /> },
        { label: "Adjustments", path: "/inventory/adjustments", icon: <AdjustIcon /> },
      ],
    },
    {
      group: "Sales",
      items: [
        { label: "Orders", path: "/orders", icon: <CartIcon /> },
        { label: "Customers", path: "/customers", icon: <UserIcon /> },
      ],
    },
    {
      group: "Analytics",
      items: [
        { label: "Reports", path: "/reports", icon: <ReportIcon /> },
      ],
    },
    {
      group: "Configuration",
      items: [
        { label: "Settings", path: "/settings", icon: <SettingsIcon /> },
      ],
    },
  ];

  const linkStyle = (path: string) => {
    const isActive = pathname === path || (path !== "/dashboard" && pathname.startsWith(path));
    return `group flex items-center gap-4 px-3 py-3 rounded-2xl transition-all duration-300 relative overflow-hidden
    ${isActive
      ? "bg-white/10 text-pink-400 shadow-[inset_0_0_10px_rgba(236,72,153,0.1)] border border-white/10"
      : "text-zinc-500 hover:text-white hover:bg-white/5 border border-transparent"}`;
  };

  const hideScrollbar = "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden";

  return (
    <div className="h-screen flex items-center px-2 py-4 sticky top-0 z-50">
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`h-full border border-white/20 backdrop-blur-2xl flex flex-col justify-between transition-all duration-500 ease-in-out shadow-2xl bg-white/10 
        ${isHovered ? "w-64 rounded-[2rem] p-5" : "w-20 rounded-[2.5rem] p-4"}`}
      >
        {/* --- TOP SECTION --- */}
        <div className={`overflow-y-auto ${hideScrollbar}`}>
          {/* LOGO */}
          <Link href="/settings" className="flex items-center gap-3 mb-10 px-2 mt-2 group/logo outline-none">
            <div className="min-w-[42px] h-[42px] bg-gradient-to-br from-pink-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg shadow-pink-500/20 group-hover/logo:scale-110 transition-transform duration-300">
              <span className="text-white font-black text-xl italic">M</span>
            </div>
            <div className={`transition-all duration-300 ${isHovered ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4 pointer-events-none"}`}>
                <h1 className="font-black tracking-tighter text-lg text-white whitespace-nowrap uppercase italic">MyInventory</h1>
                <p className="text-[8px] text-pink-500 font-bold tracking-[0.3em] -mt-1 uppercase">Precision Core</p>
            </div>
          </Link>

          {/* Navigation Groups */}
          <nav className="space-y-6">
            {navSections.map((section) => (
              <div key={section.group}>
                <p className={`text-[9px] font-black text-zinc-500 px-4 mb-2 uppercase tracking-[0.2em] transition-opacity duration-300 ${isHovered ? "opacity-100" : "opacity-0"}`}>
                  {section.group}
                </p>
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const isActive = pathname === item.path || (item.path !== "/dashboard" && pathname.startsWith(item.path));
                    return (
                      <Link key={item.path} href={item.path} className={linkStyle(item.path)}>
                        <div className={`min-w-[20px] transition-all duration-300 ${isActive ? "scale-110 text-pink-500" : "group-hover:scale-110 group-hover:text-white"}`}>
                          {item.icon}
                        </div>
                        <span className={`font-bold text-sm transition-all duration-300 whitespace-nowrap ${isHovered ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4 pointer-events-none"}`}>
                          {item.label}
                        </span>
                        {isActive && (
                          <div className="absolute right-0 w-1 h-6 bg-gradient-to-b from-pink-500 to-purple-500 rounded-l-full shadow-[0_0_15px_rgba(236,72,153,0.6)]" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* --- BOTTOM SECTION --- */}
        <div className="pt-4 border-t border-white/10 mt-4">
          <button
            onClick={handleLogout}
            className="group flex items-center gap-4 w-full px-3 py-3 rounded-2xl transition-all duration-300 bg-red-500/10 hover:bg-red-500/20 text-red-500/70 hover:text-red-400 overflow-hidden"
          >
            <div className="min-w-[20px] flex justify-center"><LogoutIcon /></div>
            <span className={`font-black text-[10px] uppercase tracking-widest transition-all duration-300 whitespace-nowrap ${isHovered ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
              Exit System
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* --- SAAS ICONS --- */
const HomeIcon = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>;
const BoxIcon = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/></svg>;
const FolderIcon = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>;
const AdjustIcon = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4"/></svg>;
const CartIcon = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>;
const UserIcon = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/></svg>;
const ReportIcon = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>;
const SettingsIcon = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>;
const LogoutIcon = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>;