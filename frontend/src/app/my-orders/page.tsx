"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import CustomerNavbar from "@/components/CustomerNavbar";
import { CheckCircle, Clock, Package, Truck, AlertCircle } from "lucide-react";

const statusLabels: Record<string, string> = {
  pending: "รอชำระ / รอจัดเตรียม",
  paid: "ชำระแล้ว / รอจัดส่ง",
  shipping: "อยู่ระหว่างจัดส่ง",
  delivered: "จัดส่งสำเร็จ",
  cancelled: "ยกเลิก",
};

const statusColors: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-100",
  paid: "bg-purple-50 text-purple-700 border-purple-100",
  shipping: "bg-blue-50 text-blue-700 border-blue-100",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-100",
  cancelled: "bg-red-50 text-red-700 border-red-100",
};

export default function MyOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.get("/storefront/my-orders")
      .then((response) => setOrders(response.data))
      .catch((error) => {
        console.error("Failed to fetch orders", error);
        if (error.response?.status === 401) {
          router.push("/login?redirect=/my-orders");
        }
      })
      .finally(() => setIsLoading(false));
  }, [router]);

  return (
    <main className="min-h-screen bg-slate-50">
      <CustomerNavbar />
      <div className="p-6">
        <div className="mx-auto max-w-4xl">
          <div className="flex gap-3 mb-6">
            <button onClick={() => router.push("/")} className="text-sm font-semibold text-blue-600 hover:text-blue-700">
              ← กลับหน้าแรก
            </button>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 mb-6">ประวัติการสั่งซื้อ</h1>

          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-32 rounded-2xl bg-white border border-slate-200 animate-pulse" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <Package className="mx-auto w-12 h-12 text-slate-300 mb-3" />
              <h3 className="text-lg font-bold text-slate-900">ไม่มีคำสั่งซื้อ</h3>
              <p className="text-slate-500 mt-1">คุณยังไม่มีประวัติการสั่งซื้อสินค้า</p>
              <button
                onClick={() => router.push("/")}
                className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
              >
                เริ่มเลือกซื้อสินค้า
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  onClick={() => router.push(`/orders/${order.orderNumber}`)}
                  className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-blue-200 hover:shadow-md transition"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div>
                      <p className="text-sm text-slate-500">หมายเลขคำสั่งซื้อ</p>
                      <p className="font-mono font-bold text-slate-900">{order.orderNumber}</p>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold border ${statusColors[order.status]}`}>
                      {order.status === "delivered" && <CheckCircle className="w-4 h-4" />}
                      {order.status === "shipping" && <Truck className="w-4 h-4" />}
                      {order.status === "paid" && <Package className="w-4 h-4" />}
                      {order.status === "pending" && <Clock className="w-4 h-4" />}
                      {order.status === "cancelled" && <AlertCircle className="w-4 h-4" />}
                      {statusLabels[order.status] || order.status}
                    </span>
                  </div>

                  <div className="border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-slate-500">สินค้า {order.items.length} รายการ</p>
                        <p className="text-sm text-slate-600 mt-1 line-clamp-1">
                          {order.items.slice(0, 2).map((item: any) => item.productName).join(", ")}
                          {order.items.length > 2 && " และอื่นๆ"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">ยอดรวม</p>
                        <p className="text-lg font-bold text-slate-900">฿{Number(order.totalAmount).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="mt-3 text-right">
                      <p className="text-xs text-slate-400">
                        {new Date(order.createdAt).toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
