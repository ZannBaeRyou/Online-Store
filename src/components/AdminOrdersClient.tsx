"use client";

import { useState } from "react";
import { formatIDR } from "@/lib/money";

type AdminOrder = {
  id: string;
  status: string;
  total_idr: number;
  created_at: string;
  shipping_address: { fullName?: string; city?: string } | null;
};

const STATUSES = ["pending", "paid", "shipped", "failed", "cancelled"];

export default function AdminOrdersClient({ initialOrders }: { initialOrders: AdminOrder[] }) {
  const [orders, setOrders] = useState(initialOrders);

  async function updateStatus(orderId: string, status: string) {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    }
  }

  return (
    <div className="overflow-hidden rounded-[2rem] border border-black/10 bg-fog-card/90">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-black/10 bg-black/[0.03] text-xs uppercase tracking-widest text-stone">
          <tr>
            <th className="px-6 py-4">Order</th>
            <th className="px-4 py-4">Customer</th>
            <th className="px-4 py-4">Total</th>
            <th className="px-6 py-4 text-right">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-black/10">
          {orders.map((o) => (
            <tr key={o.id}>
              <td className="px-6 py-4 font-mono text-xs text-obsidian">#{o.id.slice(0, 8)}</td>
              <td className="px-4 py-4 text-stone">
                {o.shipping_address?.fullName ?? "Guest"} · {o.shipping_address?.city ?? "—"}
              </td>
              <td className="px-4 py-4 font-medium">{formatIDR(o.total_idr)}</td>
              <td className="px-6 py-4 text-right">
                <select
                  value={o.status}
                  onChange={(e) => updateStatus(o.id, e.target.value)}
                  className="rounded-full border border-black/15 bg-ivory px-4 py-1.5 text-xs uppercase tracking-wider text-obsidian outline-none focus:border-gold"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
