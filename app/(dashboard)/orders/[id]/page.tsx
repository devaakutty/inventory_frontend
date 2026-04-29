"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/api";
import { useParams, useRouter } from "next/navigation";

import { 
  Package, 
  Download, 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  Truck, 
  MessageSquare,
  Hash,
  User,
  MapPin
} from "lucide-react";

export default function OrderViewPage() {
  const { id } = useParams();
  const router = useRouter();

  const [order, setOrder] = useState<any>(null);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchOrder = async () => {
    const res = await apiRequest(`/orders/${id}`);
    if (res.success) setOrder(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchOrder();
  }, []);

  const updateStatus = async (status: string) => {
    const res = await apiRequest(`/orders/${id}/status`, "PUT", { status });
    if (res.success) fetchOrder();
  };

  const addComment = async () => {
    if (!comment) return;
    await apiRequest(`/orders/${id}/comment`, "POST", { comment });
    setComment("");
    fetchOrder();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#0a0a0c] text-white">Loading...</div>;

  return (
    <div className="min-h-screen p-6 lg:p-10 font-mono text-white bg-transparent">
      
      {/* --- PRINT ONLY TEMPLATE (Hidden on screen) --- */}
      <div className="hidden print:block print:text-black print:bg-white p-10 font-sans">
        <div className="flex justify-between border-b-2 border-black pb-6 mb-8">
          <div>
            <h1 className="text-3xl font-bold uppercase tracking-tighter">Shipping Manifest</h1>
            <p className="text-sm text-gray-600">Generated on {new Date().toLocaleString()}</p>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-black italic text-pink-600">TRX-{order.id}</h2>
            <p className="text-xs font-bold uppercase">Status: {order.status}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 mb-10">
          <div>
            <h3 className="text-xs font-bold uppercase text-gray-400 mb-2">Customer Details</h3>
            <p className="font-bold text-lg">{order.customer?.name || "N/A"}</p>
            <p className="text-sm">{order.customer?.email}</p>
            <p className="text-sm">{order.customer?.phone}</p>
          </div>
          <div className="text-right">
            <h3 className="text-xs font-bold uppercase text-gray-400 mb-2">Transit Log</h3>
            <p className="text-sm">Created: {new Date(order.created_at).toLocaleString()}</p>
            {order.shipped_at && <p className="text-sm">In Transit: {new Date(order.shipped_at).toLocaleString()}</p>}
            {order.delivered_at && <p className="text-sm">Delivered: {new Date(order.delivered_at).toLocaleString()}</p>}
          </div>
        </div>

        <table className="w-full text-left border-collapse mb-10">
          <thead>
            <tr className="border-b-2 border-black">
              <th className="py-2 uppercase text-xs">Product Asset</th>
              <th className="py-2 uppercase text-xs text-center">Qty</th>
              <th className="py-2 uppercase text-xs text-right">Value</th>
            </tr>
          </thead>
          <tbody>
            {order.items?.map((item: any, i: number) => (
              <tr key={i} className="border-b border-gray-200">
                <td className="py-4 font-bold uppercase text-sm">{item.name}</td>
                <td className="py-4 text-center text-sm">{item.quantity}</td>
                <td className="py-4 text-right font-bold text-sm">₹{item.price?.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="text-right border-t-2 border-black pt-4">
            <p className="text-xs uppercase font-bold text-gray-500">Total Valuation</p>
            <p className="text-3xl font-black">₹{order.total_amount?.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* --- VISUAL DASHBOARD (What you see on screen) --- */}
      <div className="max-w-6xl mx-auto print:hidden">
        {/* <div id="invoice" className="max-w-6xl mx-auto"> */}
        
        {/* HEADER SECTION */}
        <div className="flex justify-between items-center mb-12">
          <button onClick={() => router.back()} className="text-zinc-500 hover:text-white flex items-center gap-2 uppercase text-[10px] font-black">
            <ArrowLeft size={16} /> Return_to_Fleet
          </button>
          
          <button
            onClick={() => {
            // window.open(`http://localhost:5000/orders/${order.id}/invoice`, "_blank");
            window.open(`${process.env.NEXT_PUBLIC_API_URL}/orders/${order.id}/invoice`, "_blank");
            }}

            className="flex items-center gap-2 bg-white/5 border border-white/10 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-pink-500 hover:text-white transition-all active:scale-95"
                >
            <Download size={20} className="text-current" /> Print Manifest
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* MAIN DATA SECTION */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white/10 backdrop-blur-3xl border border-white/10 p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-1 bg-gradient-to-r from-pink-500 to-purple-500" />
              
              <div className="flex flex-col md:flex-row justify-between mb-10 border-b border-white/5 pb-8 gap-6">
                <div>
                  <div className="flex items-center gap-2 text-pink-500 mb-2">
                    <User size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Target_Entity</span>
                  </div>
                  <h1 className="text-4xl font-black text-white italic uppercase tracking-tighter">
                    {order.customer?.name || "Initializing..."}
                  </h1>
                  <p className="text-xs text-zinc-500 font-bold mt-1">{order.customer?.email}</p>
                </div>
                <div className="md:text-right">
                  <div className="flex items-center md:justify-end gap-2 text-purple-500 mb-2">
                    <Hash size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Transaction_ID</span>
                  </div>
                  <p className="text-3xl font-black text-white italic tracking-tighter">TRX-{order.id}</p>
                </div>
              </div>

              {/* PRODUCT LIST */}
              <div className="space-y-4 mb-10">
                <h3 className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.4em] mb-4">Manifest_Items</h3>
                {order.items?.map((item: any, i: number) => (
                  <div key={i} className="flex justify-between items-center bg-white/5 p-5 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-white/5 rounded-xl text-zinc-500"><Package size={18} /></div>
                      <div>
                        <p className="text-sm font-black text-white uppercase italic">{item.name}</p>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Quantity: {item.quantity}</p>
                      </div>
                    </div>
                    <p className="text-lg font-black text-pink-500 italic">₹{item.price?.toLocaleString()}</p>
                  </div>
                ))}
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex gap-4">
                {order.status === "pending" && (
                  <button onClick={() => updateStatus("shipped")} className="flex-1 bg-blue-600 hover:bg-blue-500 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest italic transition-all">Move to Transit</button>
                )}
                {order.status === "shipped" && (
                  <button onClick={() => updateStatus("completed")} className="flex-1 bg-green-600 hover:bg-green-500 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest italic transition-all">Confirm Delivery</button>
                )}
              </div>
            </div>
          </div>

          {/* CUSTOMER DETAILS */}
            <div className="mb-10 grid grid-cols-2 gap-6 text-sm">

            <div>
                <p className="text-zinc-500 text-xs">Customer</p>
                <p className="font-bold">{order.customer_name}</p>
                <p className="text-xs">{order.customer_phone}</p>
            </div>

            <div>
                <p className="text-zinc-500 text-xs">Address</p>
                <p className="text-xs">{order.address}</p>
            </div>

            <div>
                <p className="text-zinc-500 text-xs">Transaction ID</p>
                <p className="font-bold">TRX-{order.id}</p>
            </div>

            <div>
                <p className="text-zinc-500 text-xs">Status</p>
                <p className="font-bold uppercase">{order.status}</p>
            </div>

            </div>

            <div id="pdf-template" className="hidden">
            <div style={{ padding: 20, fontFamily: "Arial", fontSize: 12 }}>

                <h2 style={{ textAlign: "center" }}>INVOICE</h2>

                <hr />

                <p><strong>Transaction ID:</strong> TRX-{order.id}</p>
                <p><strong>Status:</strong> {order.status}</p>

                <hr />

                <p><strong>Customer:</strong> {order.customer_name}</p>
                <p><strong>Phone:</strong> {order.customer_phone}</p>
                <p><strong>Address:</strong> {order.address}</p>

                <hr />

                <h4>Products</h4>

                {order.items?.map((item: any, i: number) => (
                <div key={i} style={{ marginBottom: 5 }}>
                    {item.name} × {item.quantity} = ₹{item.price}
                </div>
                ))}

                <hr />

                <p><strong>Total:</strong> ₹{order.total_amount}</p>

                <br />

                <p><strong>Created:</strong> {new Date(order.created_at).toLocaleString()}</p>

            </div>
            </div>

          {/* SIDEBAR SECTION */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white/5 border border-white/10 p-8 rounded-[2rem]">
              <h2 className="flex items-center gap-2 text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-6">
                <Clock size={14} /> Tracking_Logs
              </h2>
              <div className="space-y-6 relative pl-4 border-l border-white/10">
                <div className="relative">
                  <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-pink-500 shadow-[0_0_10px_pink]" />
                  <p className="text-[8px] text-zinc-500 font-black uppercase">Initialization</p>
                  <p className="text-[10px] font-bold text-white">{new Date(order.created_at).toLocaleString()}</p>
                </div>
                {order.shipped_at && (
                  <div className="relative">
                    <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-yellow-400 shadow-[0_0_10px_yellow]" />
                    <p className="text-[8px] text-zinc-500 font-black uppercase">Transit_Start</p>
                    <p className="text-[10px] font-bold text-white">{new Date(order.shipped_at).toLocaleString()}</p>
                  </div>
                )}
                {order.delivered_at && (
                  <div className="relative">
                    <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_green]" />
                    <p className="text-[8px] text-zinc-500 font-black uppercase">Final_Handover</p>
                    <p className="text-[10px] font-bold text-white">{new Date(order.delivered_at).toLocaleString()}</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

<style jsx global>{`
  @media print {
    body {
      background: white !important;
      color: black !important;
    }
  }
`}</style>