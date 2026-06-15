"use client";

import { useEffect, useState } from "react";
import { Bell, Package, Truck, CheckCircle } from "lucide-react";
import CustomerNavbar from "@/components/CustomerNavbar";
import { api } from "@/lib/axios";

export default function NotificationsPage() {
  const [lastOrder, setLastOrder] = useState<string | null>(null);
  const [lastOrderStatus, setLastOrderStatus] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem("last-order-number");
      setLastOrder(saved);
      if (saved) {
        api.get(`/storefront/orders/${saved}`).then((response) => setLastOrderStatus(response.data)).catch(() => null);
      }
    }
  }, []);

  const notifications = [
    {
      icon: Package,
      title: "ยินดีต้อนรับสู่ Warehouse Store",
      message: "เลือกสินค้าและกดใส่ตะกร้าเพื่อเริ่มสั่งซื้อ",
      time: "ตอนนี้",
    },
    lastOrder
      ? {
          icon: Truck,
          title: "มีคำสั่งซื้อล่าสุด",
          message: lastOrderStatus ? `สถานะปัจจุบัน: ${lastOrderStatus.status}. คลิกเพื่อดูรายละเอียด` : `ติดตามสถานะคำสั่งซื้อ ${lastOrder}`,
          time: "ล่าสุด",
        }
      : {
          icon: Bell,
          title: "ยังไม่มีแจ้งเตือนการจัดส่ง",
          message: "หลังจากชำระสินค้า ระบบจะแสดงสถานะการจัดส่งที่นี่",
          time: "รอคำสั่งซื้อ",
        },
    {
      icon: CheckCircle,
      title: "ระบบพร้อมใช้งาน",
      message: "แอดมินสามารถตรวจสอบคำสั่งซื้อจากหลังบ้านได้",
      time: "ระบบ",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      <CustomerNavbar />
      <div className="p-6">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">แจ้งเตือน</h1>
            <p className="text-slate-500">การแจ้งเตือนคำสั่งซื้อและการจัดส่ง</p>
          </div>
        </div>

        <div className="space-y-3">
          {notifications.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={index} className="rounded-2xl border border-slate-200 bg-white p-4 flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-semibold text-slate-900">{item.title}</h3>
                    <span className="text-xs text-slate-400">{item.time}</span>
                  </div>
                  <p className="text-sm text-slate-500 mt-1">{item.message}</p>
                </div>
              </div>
            );
          })}
        </div>
        </div>
      </div>
    </main>
  );
}
