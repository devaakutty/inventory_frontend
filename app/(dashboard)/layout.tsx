"use client";

import Sidebar from "@/components/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    /* Main Wrapper: Uses your specific indigo/purple gradient */
    <div className="flex h-screen w-full overflow-hidden bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] text-white relative">
      
      {/* --- AMBIENT BRAND GLOWS --- */}
      <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-pink-500/10 blur-[120px] rounded-full pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none z-0" />

      {/* Sidebar - Sticky/Fixed */}
      <div className="relative z-20">
        <Sidebar />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 relative overflow-hidden z-10">
        
        {/* Content Container: 
            1. m-4 creates the 'floating' effect.
            2. bg-white/10 + backdrop-blur-2xl provides the exact glass feel.
            3. no-scrollbar allows scrolling child content without the bar.
        */}
        <div className="flex-1 overflow-y-auto no-scrollbar m-4 rounded-[2.5rem] bg-white/10 border border-white/10 backdrop-blur-2xl shadow-2xl flex flex-col">
          {children}
        </div>

      </main>

      {/* Premium Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] blend-overlay z-50" />
    </div>
  );
}