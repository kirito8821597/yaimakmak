"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import CustomerNavbar from "@/components/CustomerNavbar";
import { CheckCircle, Circle, Package, Truck, Clock, AlertCircle } from "lucide-react";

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

export default function OrderTrackingPage() {
  const params = useParams();
  const router = useRouter();
  const orderNumber = params.orderNumber as string;
  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.get(`/storefront/orders/${orderNumber}`)
      .then((response) => {
        setOrder(response.data);
        localStorage.setItem("last-order-number", orderNumber);
      })
      .catch((error) => {
        console.error(error);
      })
      .finally(() => setIsLoading(false));
  }, [orderNumber]);

  return (
    <main className="min-h-screen bg-slate-50">
      <CustomerNavbar />
      <div className="p-6">
      <div className="mx-auto max-w-4xl">
        <div className="flex gap-3 mb-4">
          <button onClick={() => router.push("/")} className="text-sm font-semibold text-blue-600 hover:text-blue-700">
            ← กลับหน้าแรก
          </button>
          <button onClick={() => router.push("/cart")} className="text-sm font-semibold text-blue-600 hover:text-blue-700">
            ← กลับไปตะกร้า
          </button>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">ติดตามคำสั่งซื้อ</h1>
              <p className="text-slate-500 mt-1">หมายเลขคำสั่งซื้อ: {orderNumber}</p>
            </div>
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold border ${statusColors[order?.status] || statusColors.pending}`}>
              {order?.status === "delivered" && <CheckCircle className="w-4 h-4" />}
              {order?.status === "shipping" && <Truck className="w-4 h-4" />}
              {order?.status === "paid" && <Package className="w-4 h-4" />}
              {order?.status === "pending" && <Clock className="w-4 h-4" />}
              {order?.status === "cancelled" && <AlertCircle className="w-4 h-4" />}
              {statusLabels[order?.status] || order?.status || "รอประมวลผล"}
            </span>
          </div>

          {isLoading ? (
            <div className="mt-8 text-center text-slate-400">กำลังโหลดสถานะ...</div>
          ) : order ? (
            <>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">ลูกค้า</p>
                  <p className="font-semibold text-slate-900 mt-1">{order.customer?.customer_name}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">ยอดรวม</p>
                  <p className="font-semibold text-slate-900 mt-1">฿{Number(order.totalAmount).toLocaleString()}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">วันที่สั่งซื้อ</p>
                  <p className="font-semibold text-slate-900 mt-1">{new Date(order.createdAt).toLocaleString("th-TH")}</p>
                </div>
              </div>

              <div className="mt-8">
                <h2 className="text-lg font-bold text-slate-900 mb-4">สถานะการจัดส่ง</h2>
                <div className="space-y-4">
                  {order.trackingSteps.map((step: any, index: number) => {
                    const Icon = step.status === "delivered" ? CheckCircle : step.status === "shipping" ? Truck : step.status === "paid" ? Package : Circle;
                    return (
                      <div key={step.status} className={`flex gap-4 ${!step.done ? "opacity-50" : ""}`}>
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${step.done ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-400"}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 border-b border-slate-100 pb-4">
                          <div className="flex items-center justify-between gap-3">
                            <h3 className="font-semibold text-slate-900">{step.label}</h3>
                            <span className="text-xs text-slate-500">{new Date(step.date).toLocaleString("th-TH")}</span>
                          </div>
                          <p className="text-sm text-slate-500 mt-1">{step.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8">
                <h2 className="text-lg font-bold text-slate-900 mb-3">สินค้าในคำสั่งซื้อ</h2>
                <div className="rounded-2xl border border-slate-200 overflow-hidden">
                  {order.items.map((item: any, index: number) => (
                    <div key={index} className="flex items-center justify-between gap-4 p-4 border-b border-slate-100 last:border-b-0">
                      <div>
                        <p className="font-medium text-slate-900">{item.productName}</p>
                        <p className="text-sm text-slate-500">จำนวน {item.qty} ชิ้น</p>
                      </div>
                      <p className="font-semibold text-slate-900">฿{Number(item.subtotal).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
              ไม่พบคำสั่งซื้อ
            </div>
          )}
        </div>
      </div>
      </div>
    </main>
  );
}
