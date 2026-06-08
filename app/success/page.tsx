"use client";
import { useCart } from "@/context/CartContext";
import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { markOrderAsPaid } from "@/app/actions/confirm";

export default function SuccessPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");
  const sessionId = searchParams.get("session_id");

  const { clearCart } = useCart();
  const hasCleared = useRef(false);
  useEffect(() => {
    if (orderId && sessionId) markOrderAsPaid(orderId, sessionId);
    if (!hasCleared.current) {
      clearCart();
      hasCleared.current = true;
      console.log("Cart cleared on success page");
    }
  }, [clearCart]);
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-4xl font-bold text-green-500">Order Successful!</h1>
      <p className="text-default-500 mt-4">Thank you for your purchase.</p>
      <p className="text-xs text-default-500 italic">Reference: {sessionId}</p>
      <p className="text-xs text-default-500 italic">Order ID: {orderId}</p>
    </div>
  );
}
