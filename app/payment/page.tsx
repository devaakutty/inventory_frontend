"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import { apiRequest } from "@/services/api";

export default function PaymentPage() {
  const params = useSearchParams();
  const router = useRouter();
  const plan = params.get("plan");

  const [method, setMethod] = useState<"upi" | "card">("upi");
  const [loading, setLoading] = useState(false);

  const [upi, setUpi] = useState("");
  const [card, setCard] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: "",
  });

  const [toast, setToast] = useState<{
    show: boolean;
    message: string;
    type: "success" | "error";
  }>({ show: false, message: "", type: "success" });

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ show: true, message, type });

    setTimeout(() => {
      setToast({ show: false, message: "", type: "success" });
    }, 2000);
  };

  const handlePayment = async () => {
    setLoading(true);

    const res = await apiRequest("/auth/upgrade-plan", "POST", {
      plan,
      amount: 399, // or dynamic
      method,
    });

    console.log("PAYMENT SAVE:", res);

    if (res.success) {
      setToast({
        show: true,
        message: "Payment Successful ✅",
      });

      setTimeout(() => {
        router.push("/dashboard");
      }, 2000);
    } else {
      setToast({
        show: true,
        message: "Payment failed ❌",
      });
    }

    setLoading(false);
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] text-white">

      {/* 🔥 TOAST */}
      {toast.show && (
        <div
          className={`fixed top-6 right-6 px-6 py-3 rounded-xl shadow-lg animate-slideIn ${
            toast.type === "success" ? "bg-green-500" : "bg-red-500"
          }`}
        >
          {toast.message}
        </div>
      )}

      <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl p-10 w-[360px]">

        <h1 className="text-xl font-bold mb-4 text-center">
          Payment for {plan?.toUpperCase()} Plan
        </h1>

        {/* 🔘 SWITCH */}
        <div className="flex mb-6 bg-white/10 rounded-xl p-1">
          <button
            onClick={() => setMethod("upi")}
            className={`flex-1 py-2 text-xs font-bold rounded-lg ${
              method === "upi"
                ? "bg-gradient-to-r from-pink-500 to-purple-500"
                : ""
            }`}
          >
            UPI
          </button>

          <button
            onClick={() => setMethod("card")}
            className={`flex-1 py-2 text-xs font-bold rounded-lg ${
              method === "card"
                ? "bg-gradient-to-r from-pink-500 to-purple-500"
                : ""
            }`}
          >
            Card
          </button>
        </div>

        {/* 📱 UPI */}
        {method === "upi" && (
          <div className="space-y-4">
            <input
              value={upi}
              onChange={(e) => setUpi(e.target.value)}
              type="text"
              placeholder="example@upi"
              className="w-full p-3 rounded-lg bg-white/10 outline-none text-sm"
            />

            <button
              onClick={handlePayment}
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold bg-gradient-to-r from-pink-500 to-purple-500"
            >
              {loading ? "Processing..." : "Pay via UPI 🚀"}
            </button>
          </div>
        )}

        {/* 💳 CARD */}
        {method === "card" && (
          <div className="space-y-4">
            <input
              value={card.number}
              onChange={(e) =>
                setCard({ ...card, number: e.target.value })
              }
              type="text"
              placeholder="Card Number"
              className="w-full p-3 rounded-lg bg-white/10 outline-none text-sm"
            />

            <div className="flex gap-2">
              <input
                value={card.expiry}
                onChange={(e) =>
                  setCard({ ...card, expiry: e.target.value })
                }
                type="text"
                placeholder="MM/YY"
                className="w-1/2 p-3 rounded-lg bg-white/10 outline-none text-sm"
              />
              <input
                value={card.cvv}
                onChange={(e) =>
                  setCard({ ...card, cvv: e.target.value })
                }
                type="text"
                placeholder="CVV"
                className="w-1/2 p-3 rounded-lg bg-white/10 outline-none text-sm"
              />
            </div>

            <input
              value={card.name}
              onChange={(e) =>
                setCard({ ...card, name: e.target.value })
              }
              type="text"
              placeholder="Card Holder Name"
              className="w-full p-3 rounded-lg bg-white/10 outline-none text-sm"
            />

            <button
              onClick={handlePayment}
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold bg-gradient-to-r from-pink-500 to-purple-500"
            >
              {loading ? "Processing..." : "Pay via Card 💳"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}