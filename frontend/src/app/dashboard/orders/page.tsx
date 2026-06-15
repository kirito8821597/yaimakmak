"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/axios";
import { Package, Truck, CheckCircle, Clock, Save } from "lucide-react";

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

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [draftStatus, setDraftStatus] = useState<Record<number, string>>({});
  const [isUpdating, setIsUpdating] = useState<Record<number, boolean>>({});
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState<"active" | "history">("active");

  const filteredOrders = orders.filter((order) => {
    if (activeTab === "active") {
      return order.status !== "delivered" && order.status !== "cancelled";
    }
    return order.status === "delivered" || order.status === "cancelled";
  });

  const fetchOrders = async () => {
    try {
      const response = await api.get("/admin/orders");
      const data = response.data || [];
      setOrders(data);
      setDraftStatus(data.reduce((acc: Record<number, string>, order: any) => {
        acc[order.id] = order.status;
        return acc;
      }, {}));
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateStatus = async (orderId: number, status: string) => {
    setIsUpdating((current) => ({ ...current, [orderId]: true }));
    setMessage("");

    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status });
      setMessage("อัพเดทสถานะคำสั่งซื้อแล้ว");
      await fetchOrders();
    } catch (error: any) {
      setMessage(error.response?.data?.message || "อัพเดทสถานะไม่สำเร็จ");
      await fetchOrders();
    } finally {
      setIsUpdating((current) => ({ ...current, [orderId]: false }));
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">จัดการคำสั่งซื้อลูกค้า</h2>
        <p className="text-slate-500 mt-1">เปลี่ยนสถานะการจัดส่ง ลูกค้าจะเห็นสถานะในหน้าแจ้งเตือนและหน้าติดตามคำสั่งซื้อ</p>
      </div>

      {message && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-700">
          {message}
        </div>
      )}

      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("active")}
          className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === "active"
              ? "border-blue-600 text-blue-700"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          รอดำเนินการ / กำลังจัดส่ง
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === "history"
              ? "border-blue-600 text-blue-700"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          ประวัติคำสั่งซื้อ
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">เลขที่</th>
                <th className="px-6 py-4">ลูกค้า</th>
                <th className="px-6 py-4">สินค้า</th>
                <th className="px-6 py-4 text-right">ยอดรวม</th>
                <th className="px-6 py-4">สถานะปัจจุบัน</th>
                <th className="px-6 py-4">เปลี่ยนสถานะ</th>
                <th className="px-6 py-4">วันที่</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">กำลังโหลดข้อมูล...</td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    {activeTab === "active" ? "ไม่มีคำสั่งซื้อที่กำลังดำเนินการ" : "ไม่มีข้อมูลประวัติคำสั่งซื้อ"}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-700">{order.order_number}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{order.customer?.customer_name}</div>
                      <div className="text-xs text-slate-500">{order.customer?.phone}</div>
                    </td>
                    <td className="px-6 py-4">
                      {order.orderDetails?.map((detail: any) => (
                        <div key={detail.id} className="text-slate-600">
                          {detail.product?.product_name} x {detail.qty}
                        </div>
                      ))}
                    </td>
                    <td className="px-6 py-4 text-right font-semibold">฿{Number(order.total_amount).toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold border ${statusColors[order.status] || statusColors.pending}`}>
                        {order.status === "delivered" && <CheckCircle className="w-3.5 h-3.5" />}
                        {order.status === "shipping" && <Truck className="w-3.5 h-3.5" />}
                        {order.status === "paid" && <Package className="w-3.5 h-3.5" />}
                        {order.status === "pending" && <Clock className="w-3.5 h-3.5" />}
                        {order.status === "cancelled" && <Clock className="w-3.5 h-3.5" />}
                        {statusLabels[order.status] || order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <select
                          value={draftStatus[order.id] || order.status}
                          onChange={(event) => setDraftStatus((current) => ({ ...current, [order.id]: event.target.value }))}
                          onPointerDown={(event) => event.stopPropagation()}
                          disabled={isUpdating[order.id]}
                          className="relative z-10 min-w-40 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:opacity-50"
                        >
                          {Object.entries(statusLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => updateStatus(order.id, draftStatus[order.id] || order.status)}
                          disabled={isUpdating[order.id] || draftStatus[order.id] === order.status}
                          className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Save className="w-3.5 h-3.5" />
                          บันทึก
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{new Date(order.order_date).toLocaleString("th-TH")}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
