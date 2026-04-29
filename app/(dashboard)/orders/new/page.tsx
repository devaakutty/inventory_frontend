"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/services/api";
import { useRouter } from "next/navigation";
import { Trash2, User, Package, Plus, Minus, ShoppingCart } from "lucide-react";

export default function NewOrderPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [cart, setCart] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [notification, setNotification] = useState<{msg: string, type: 'pos' | 'neg'} | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const prodRes = await apiRequest("/products");
      if (prodRes.success) setProducts(prodRes.data);
      const custRes = await apiRequest("/customers");
      if (custRes.success) setCustomers(custRes.data);
    };
    fetchData();
  }, []);

  const notify = (msg: string, type: 'pos' | 'neg') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const addToCart = (product: any) => {
    const exists = cart.find((item) => item.id === product.id);
    if (exists) {
      updateQty(product.id, 1);
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  // ✅ Updated: Handle Quantity Increase (Ingress) and Decrease (Degress)
  const updateQty = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.qty + delta);
        // Check stock limit if necessary
        if (delta > 0 && newQty > item.stock) {
          notify("MAX_STOCK_REACHED", "neg");
          return item;
        }
        return { ...item, qty: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: number) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  const total = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

  const handleSubmit = async () => {
    if (!selectedCustomer) return notify("SELECT_CUSTOMER_REQUIRED", "neg");
    if (cart.length === 0) return notify("ERROR: CART_EMPTY", "neg");

    setLoading(true);

    const formattedItems = cart.map((item) => ({
    product_id: item.id,
    quantity: item.qty,   // 🔥 FIX
    price: item.price,
  }));

    const res = await apiRequest("/orders", "POST", {
      customer_id: selectedCustomer.id,
      total,
      items: formattedItems, // 🔥 IMPORTANT: Ensure backend expects this format
    });

    if (res.success) {
      notify("TRANSACTION_AUTHORIZED", "pos");
      setTimeout(() => router.push("/orders"), 1500);
    } else {
      notify("INITIALIZATION_FAILED", "neg");
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-8 no-scrollbar overflow-hidden bg-transparent font-mono relative">
      
      {/* NOTIFICATION HUD */}
      {notification && (
        <div className={`fixed top-10 right-10 z-[100] px-8 py-4 rounded-2xl border backdrop-blur-3xl animate-in slide-in-from-right-10 duration-500 shadow-2xl ${
          notification.type === 'pos' ? 'bg-green-500/10 border-green-500/50 text-green-400' : 'bg-red-500/10 border-red-500/50 text-red-400'
        }`}>
          <span className="text-[10px] font-black uppercase tracking-widest italic">{notification.msg}</span>
        </div>
      )}

      {/* HEADER */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-black text-white uppercase italic tracking-tighter leading-none">Initialize TRX</h1>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.3em] mt-2">Fiscal Outbound Node Deployment</p>
        </div>
        <button onClick={() => router.back()} className="bg-white/5 border border-white/10 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest italic hover:bg-red-500/10 hover:border-red-500/50 transition-all">
          Abort Transaction
        </button>
      </div>

      <div className="flex-1 flex gap-8 overflow-hidden">
        
        {/* LEFT: SELECTION COLUMN */}
        <div className="flex-1 flex flex-col gap-8 overflow-y-auto no-scrollbar">
          
          <section>
            <h2 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest border-l-2 border-purple-500 pl-4 mb-4">Target Entity Selection</h2>
            <div className="bg-white/5 border border-white/10 rounded-[2rem] p-6">
              <select
                onChange={(e) => {
                  const customer = customers.find((c: any) => c.id === Number(e.target.value));
                  setSelectedCustomer(customer);
                }}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 text-[10px] font-bold uppercase tracking-widest text-white outline-none focus:border-purple-500 transition-all appearance-none cursor-pointer"
              >
                <option value="" className="bg-zinc-900">-- Select Authorized Customer --</option>
                {customers.map((c: any) => (
                  <option key={c.id} value={c.id} className="bg-zinc-900 italic">{c.name} // {c.email}</option>
                ))}
              </select>

              {selectedCustomer && (
                <div className="mt-4 p-4 bg-purple-500/5 border border-purple-500/20 rounded-xl flex items-center gap-4 animate-in fade-in slide-in-from-top-2">
                  <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <User className="text-purple-500" size={18} />
                  </div>
                  <div>
                    <p className="text-xs text-white font-black italic uppercase tracking-tight">{selectedCustomer.name}</p>
                    <p className="text-[9px] text-zinc-500 font-bold uppercase">{selectedCustomer.phone} // {selectedCustomer.email}</p>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="pb-10">
            <h2 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest border-l-2 border-pink-500 pl-4 mb-4">Available Assets</h2>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {products.map((product: any) => (
                <button 
                  key={product.id}
                  onClick={() => addToCart(product)}
                  disabled={product.stock <= 0}
                  className="bg-white/5 border border-white/10 rounded-[1.8rem] p-6 text-left hover:border-pink-500/50 transition-all flex justify-between items-center group disabled:opacity-30"
                >
                  <div>
                    <p className="text-sm font-black text-white uppercase italic tracking-tighter">{product.name}</p>
                    <p className="text-[9px] text-zinc-500 font-bold uppercase mt-1">STOCK: {product.stock} Units</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-black text-pink-500 italic">₹{product.price.toLocaleString()}</p>
                    <span className="text-[8px] font-black text-white/20 group-hover:text-pink-500 uppercase tracking-widest">Add_Unit+</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT: DEPLOYMENT SUMMARY */}
        <div className="w-[420px] bg-white/10 border border-white/10 rounded-[2.5rem] backdrop-blur-3xl p-3 mb- flex flex-col shadow-2xl relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-500 to-purple-500 opacity-50" />
          
          <h2 className="text-[10px] font-black text-white uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
            <ShoppingCart size={14} className="text-pink-500" /> Deployment Summary
          </h2>

          <div className="mb-0 pb-2 border-b border-white/5">
            {selectedCustomer ? (
              <div className="animate-in fade-in">
                <p className="text-[8px] text-zinc-500 font-black uppercase tracking-widest mb-1">Target Node</p>
                <div className="flex items-center gap-2">
                  <p className="text-lg font-black text-white italic uppercase tracking-tighter">{selectedCustomer.name}</p>
                  <div className="px-2 py-0.5 bg-green-500/10 border border-green-500/30 rounded text-[7px] font-black text-green-400 uppercase tracking-tighter">Verified</div>
                </div>
              </div>
            ) : (
              <div className="py-2 px-4 bg-red-500/5 border border-red-500/20 rounded-xl pulse">
                <p className="text-[9px] font-black text-red-400/60 uppercase tracking-widest italic animate-pulse">Pending_Node_Selection...</p>
              </div>
            )}
          </div>
          
          <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 mb-0.5">
            {cart.map((item) => (
              <div key={item.id} className="bg-black/40 p-2 rounded-3xl border border-white/5 flex flex-col gap-0 transition-all hover:border-pink-500/20">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="text-xs font-black text-white italic uppercase">{item.name}</p>
                    <p className="text-[10px] text-pink-500 font-black mt-0.5 tracking-tight italic">Unit_Price: ₹{item.price.toLocaleString()}</p>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} className="text-zinc-600 hover:text-red-500 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="flex items-center justify-between bg-white/5 rounded-2xl p-0 px-4 mt-0.5">
                  <div className="flex items-center gap-2">
                    {/* Degress (Decrease) Button */}
                    <button onClick={() => updateQty(item.id, -1)} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white hover:bg-pink-500/20 transition-all">
                      <Minus size={12} />
                    </button>
                    
                    <span className="text-xs font-black text-white w-4 text-center">{item.qty}</span>
                    
                    {/* Ingress (Increase) Button */}
                    <button onClick={() => updateQty(item.id, 1)} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white hover:bg-purple-500/20 transition-all">
                      <Plus size={12} />
                    </button>
                  </div>
                  <p className="text-xs font-black text-white tracking-tighter italic">Total: ₹{(item.price * item.qty).toLocaleString()}</p>
                </div>
              </div>
            ))}
            {cart.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center opacity-30 text-center py-10">
                <Package size={24} className="mb-2 text-zinc-600" />
                <p className="text-[10px] text-zinc-600 font-black italic uppercase tracking-[0.2em]">Awaiting Asset Input...</p>
              </div>
            )}
          </div>

          {/* TOP INFO LINE */}
            <>
            <div className="flex justify-between items-center px-2">
              <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">
                Net_Valuation
              </p>
              <p className="text-[9px] font-bold text-zinc-500 uppercase">
                {cart.length} Assets Attached
              </p>
            </div>

            {/* MAIN PRICE DISPLAY */}
            <div className="flex justify-between items-baseline px-2">
              <span className="text-xs font-black text-pink-500 italic">TOTAL_</span>
              <p className="text-3xl font-black text-white italic tracking-tighter leading-none">
                ₹{total.toLocaleString()}
              </p>
            </div>
            
            <button 
              onClick={handleSubmit} 
              disabled={loading || cart.length === 0} 
              className="w-full bg-gradient-to-r from-pink-500 to-purple-500 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] italic shadow-lg shadow-pink-500/20 hover:scale-[1.01] active:scale-95 transition-all disabled:opacity-50"
            >
              {loading ? "PROCESSING..." : "Authorize TRX"}
            </button>

            </>
        </div>
        </div>
      </div>
  );
}