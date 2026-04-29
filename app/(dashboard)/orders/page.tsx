"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/api";
import { useRouter } from "next/navigation";
import { Plus, Eye, Trash2, ShieldAlert, CheckCircle2, Package, Truck, Inbox, MoreHorizontal } from "lucide-react";

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{msg: string, type: 'pos' | 'neg'} | null>(null);

  const [activeOrder, setActiveOrder] = useState<any>(null);
  const [comment, setComment] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [comments, setComments] = useState<any[]>([]);
// Fetch orders from API
  const fetchOrders = async () => {
    setLoading(true);
    const res = await apiRequest("/orders");
    if (res.success) setOrders(res.data);
    setLoading(false);
  };
  // Optimistic UI update for status change

  const updateStatus = async (id: number, status: string) => {
    const res = await apiRequest(`/orders/${id}/status`, "PUT", { status });

    console.log("STATUS RES:", res); // 👈 ADD THIS

    if (res.success) {
      notify("STATUS_UPDATED", "pos");
      fetchOrders();
    } else {
      notify(res.message || "STATUS_UPDATE_FAILED", "neg");
    }
  };

  useEffect(() => { fetchOrders(); }, []);
// Notification helper
  const notify = (msg: string, type: 'pos' | 'neg') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };
// Handle purge with confirmation
  const handlePurge = async (id: number) => {
    if(!confirm("CONFIRM_LEDGER_PURGE?")) return;
    const res = await apiRequest(`/orders/${id}`, "DELETE");
    if (res.success) {
      notify("ORDER_PURGED_FROM_LEDGER", "pos");
      setOrders(prev => prev.filter((o: any) => o.id !== id));
    } else {
      notify("PURGE_REJECTED_BY_SYSTEM", "neg");
    }
  };

  return (
    <div className="h-full flex flex-col p-6 lg:p-10 bg-transparent font-mono selection:bg-pink-500/30">
      
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 px-2">
        <div>
          <h1 className="text-3xl font-black text-white uppercase italic tracking-tighter">
            Package Flow
          </h1>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.3em] mt-1">
            Tracking Logistics Telemetry
          </p>
        </div>
              {/* --- NOTIFICATION HUD --- */}
      {notification && (
        <div className={`fixed top-10 right-60 z-50 p-4 rounded-2xl backdrop-blur-3xl border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-300 ${
          notification.type === 'pos' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
        }`}>
          <p className="text-[10px] font-black uppercase tracking-widest">{notification.msg}</p>
        </div>
      )}

        <button
          onClick={() => router.push("/orders/new")}
          className="mt-4 md:mt-0 bg-gradient-to-r from-pink-500 to-purple-500 px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase italic shadow-lg shadow-pink-500/25 hover:scale-105 active:scale-95 transition-all"
        >
          <span className="flex items-center gap-2">
            <Plus size={14} />
            Create New Order
          </span>
        </button>
      </div>

      {/* --- KANBAN GRID --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 overflow-hidden">
        
        {[
          { title: "Not Shipped", status: "pending", glow: "from-blue-500/50", icon: <Inbox size={18}/> },
          { title: "In Transit", status: "shipped", glow: "from-yellow-500/50", icon: <Truck size={18}/> },
          { title: "Delivered", status: "completed", glow: "from-green-500/50", icon: <CheckCircle2 size={18}/> },
        ].map((col) => (
          <div
            key={col.status}
            className="flex flex-col bg-white/10 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl"
          >
            {/* COLUMN HEADER */}
            <div className={`p-7 flex items-center justify-between border-b border-white/5 bg-gradient-to-b ${col.glow} to-transparent`}>
              <div className="flex items-center gap-4">
                <div className="p-2.5 bg-white/5 rounded-xl text-white/80 border border-white/5">
                  {col.icon}
                </div>
                <h3 className="text-[11px] font-black uppercase tracking-widest text-white italic">
                  {col.title}
                </h3>
              </div>
              <div className="px-3 py-1 bg-black/20 rounded-full border border-white/5">
                <span className="text-[9px] font-bold text-zinc-400 tracking-tighter">
                  QTY: {orders.filter((o: any) => (o.status || "pending") === col.status).length}
                </span>
              </div>
            </div>

            {/* CARDS AREA */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">
              {orders
                .filter((o: any) => (o.status || "pending") === col.status)
                .map((order: any) => (
                  <div
                    key={order.id}
                    // onClick={() => setActiveOrder(order)}
                    // onClick={async () => {
                    //   setActiveOrder(order);

                    //   const res = await apiRequest(`/orders/${order.id}/comments`);
                    //   if (res.success) {
                    //     setComments(res.data);
                    //   }
                    // }}
                    className="bg-white/5 border border-white/10 rounded-[0.8rem] p-1 transition-all hover:bg-white/[0.08] hover:translate-y-[-2px] group shadow-sm"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="text-[8px] text-zinc-700 font-bold uppercase tracking-[0.2em] mb-1">Logistics ID</p>
                        <p className="text-sm font-black text-white uppercase italic tracking-tight">TRX-{order.id}</p>
                      </div>
                      <div className="px-3 py-2 bg-gradient-to-br from-pink-500/10 to-purple-500/10 border border-pink-500/20 rounded-xl">
                        <p className="text-[11px] font-black text-pink-500 italic">₹{order.total_amount}</p>
                      </div>
                    </div>

                    <div className="h-px bg-white/5 w-full mb-5" />

                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[8px] text-zinc-600 font-bold uppercase mb-0.5">Uplink Date</span>
                        <span className="text-[10px] text-zinc-400 font-bold tracking-tight">
                          {new Date(order.created_at).toLocaleDateString()}
                        </span>
                        <div className="mt-3 space-y-1 text-[9px]">
                          <div className="flex justify-between text-zinc-700">
                            <span>Created</span>
                            <span>{new Date(order.created_at).toLocaleString()}</span>
                          </div>

                          {order.shipped_at && (
                            <div className="flex justify-between text-yellow-400">
                              <span>In Transit</span>
                              <span>{new Date(order.shipped_at).toLocaleString()}</span>
                            </div>
                          )}

                          {order.delivered_at && (
                            <div className="flex justify-between text-green-400">
                              <span>Delivered</span>
                              <span>{new Date(order.delivered_at).toLocaleString()}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex gap-2.5">
                        <button
                          onClick={() => router.push(`/orders/${order.id}`)}
                          className="p-2.5 bg-white/5 rounded-2xl hover:bg-white/10 border border-white/5 transition-all text-white/60 hover:text-white"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          onClick={() => setDeleteId(order.id)}
                          className="p-2.5 bg-red-500/5 rounded-2xl hover:bg-red-500/20 border border-red-500/10 transition-all text-red-500/60 hover:text-red-400"
                          title="Purge Entry"
                        >
                          <Trash2 size={16} />
                        </button>

                        {deleteId && (
                          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
                            <div className="bg-[#111] p-6 rounded-2xl border border-white/10 w-[300px] text-center">
                              
                              <h2 className="text-white font-bold mb-4">
                                Delete Order?
                              </h2>

                              <p className="text-xs text-zinc-400 mb-6">
                                This action cannot be undone.
                              </p>

                              <div className="flex gap-3">
                                <button
                                  onClick={() => setDeleteId(null)}
                                  className="flex-1 py-2 text-zinc-400"
                                >
                                  Cancel
                                </button>

                                <button
                                  onClick={async () => {
                                    const res = await apiRequest(`/orders/${deleteId}`, "DELETE");
                                    if (res.success) {
                                      notify("ORDER_DELETED", "pos");
                                      setOrders(prev => prev.filter((o: any) => o.id !== deleteId));
                                    }
                                    setDeleteId(null);
                                  }}
                                  className="flex-1 bg-red-500 py-2 rounded text-white"
                                >
                                  Delete
                                </button>
                              </div>

                            </div>
                          </div>
                        )}
                        {/* STATUS ACTIONS */}
                        <div className="mt-3 flex gap-2">
                          {order.status === "pending" && (
                            <button
                              // onClick={() => updateStatus(order.id, "shipped")}
                              onClick={(e) => {
                                e.stopPropagation();
                                updateStatus(order.id, "shipped");
                              }}
                              className="text-[9px] px-3 py-1 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            >
                              Ship
                            </button>
                          )}

                          {order.status === "shipped" && (
                            <button
                              // onClick={() => updateStatus(order.id, "completed")}
                              onClick={(e) => {
                                e.stopPropagation();
                                updateStatus(order.id, "completed");
                              }}
                              className="text-[9px] px-3 py-1 rounded-lg bg-green-500/10 text-green-400 border border-green-500/20"
                            >
                              Deliver
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

              {/* EMPTY STATE */}
              {!loading && orders.filter((o: any) => (o.status || "pending") === col.status).length === 0 && (
                <div className="h-40 flex flex-col items-center justify-center opacity-30 border-2 border-dashed border-white/5 rounded-[2.2rem]">
                  <Package size={24} className="mb-2 text-zinc-500" />
                  <p className="text-[9px] font-black uppercase tracking-[0.3em]">No Active Telemetry</p>
                </div>
              )}

                {/* ✅ SINGLE SIDE PANEL */}
                {activeOrder && (
                  <div className="fixed right-0 top-0 h-full w-[350px] bg-[#0a0a0c] border-l border-white/10 p-6 z-50 shadow-2xl">

                    <h2 className="text-xl font-bold text-white mb-4">
                      TRX-{activeOrder.id}
                    </h2>

                    {/* STATUS */}
                    <p className="text-xs text-zinc-400 mb-1">Status</p>
                    <p className="text-lg font-bold text-white mb-6 uppercase">
                      {activeOrder.status || "pending"}
                    </p>

                    {/* ACTIONS */}
                    <div className="flex flex-col gap-3 mb-6">

                      {(activeOrder.status === "pending" || !activeOrder.status) && (
                        <button
                          onClick={() => updateStatus(activeOrder.id, "shipped")}
                          className="bg-blue-500 py-2 rounded"
                        >
                          Move to Transit
                        </button>
                      )}

                      {activeOrder.status === "shipped" && (
                        <button
                          onClick={() => updateStatus(activeOrder.id, "completed")}
                          className="bg-green-500 py-2 rounded"
                        >
                          Mark Delivered
                        </button>
                      )}

                    </div>

                    {/* COMMENT */}
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Add comment..."
                      className="w-full p-3 bg-black/30 border border-white/10 rounded mb-3"
                    />

                    <button
                      onClick={async () => {
                        if (!comment) return;
                        await apiRequest(`/orders/${activeOrder.id}/comment`, "POST", { comment });
                        setComment("");
                      }}
                      className="w-full bg-pink-500 py-2 rounded"
                    >
                      Add Comment
                    </button>

                    <button
                      onClick={() => setActiveOrder(null)}
                      className="mt-6 text-zinc-400"
                    >
                      Close
                    </button>

                  </div>
                )}
            </div>
          </div>
        ))}
        
      </div>
      
    </div>
  );
}