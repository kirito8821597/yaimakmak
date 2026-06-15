"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { Bell, ChevronDown, LogOut, Package, ShoppingCart, Store, Truck, User, UserCheck } from "lucide-react";

const statusLabels: Record<string, string> = {
  pending: "รอชำระ / รอจัดเตรียม",
  paid: "ชำระแล้ว / รอจัดส่ง",
  shipping: "อยู่ระหว่างจัดส่ง",
  delivered: "จัดส่งสำเร็จ",
  cancelled: "ยกเลิก",
};

export default function CustomerNavbar() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { items } = useCartStore();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-4 gap-4">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2 rounded-lg text-blue-600 hover:bg-blue-50 px-2 py-1 shrink-0"
          >
            <Store className="w-7 h-7" />
            <span className="text-xl font-black tracking-tight">WAREHOUSE</span>
          </button>

          <div className="flex items-center gap-2">
            {user?.role?.role_name === "Admin" && (
              <button
                onClick={() => router.push("/dashboard")}
                className="hidden sm:flex rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                Admin Panel
              </button>
            )}

            <button
              onClick={() => router.push("/cart")}
              className="relative rounded-xl p-2.5 text-slate-600 hover:bg-slate-100"
              title="ตะกร้า"
            >
              <ShoppingCart className="w-5 h-5" />
              {items.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 rounded-full bg-blue-600 px-1 text-xs font-bold text-white flex items-center justify-center">
                  {items.length}
                </span>
              )}
            </button>

            <button
              onClick={() => router.push("/notifications")}
              className="rounded-xl p-2.5 text-slate-600 hover:bg-slate-100"
              title="แจ้งเตือน"
            >
              <Bell className="w-5 h-5" />
            </button>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setOpen((value) => !value)}
                  className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold shadow-sm hover:bg-blue-700"
                  title="เมนูผู้ใช้"
                >
                  {user.username?.charAt(0).toUpperCase()}
                </button>

                {open && (
                  <div className="absolute right-0 mt-3 w-72 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
                    <div className="p-4 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                          {user.username?.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">{user.username}</p>
                          <p className="text-xs text-slate-500">{user.role?.role_name || "User"}</p>
                        </div>
                      </div>
                    </div>

                    {user.role?.role_name === "User" && (
                      <div className="p-3">
                        <button
                          onClick={() => {
                            setOpen(false);
                            router.push("/my-orders");
                          }}
                          className="w-full rounded-xl bg-blue-50 border border-blue-100 p-3 text-left hover:bg-blue-100"
                        >
                          <div className="flex items-center gap-2 text-blue-700 font-semibold">
                            <Package className="w-4 h-4" />
                            ประวัติการสั่งซื้อ
                          </div>
                          <p className="text-sm text-slate-600 mt-1">
                            ดูสถานะและรายการคำสั่งซื้อทั้งหมด
                          </p>
                        </button>
                      </div>
                    )}

                    {user.role?.role_name === "Admin" && (
                      <div className="p-3 space-y-2">
                        <button
                          onClick={() => {
                            setOpen(false);
                            router.push("/dashboard/orders");
                          }}
                          className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3 text-left hover:bg-slate-100"
                        >
                          <div className="flex items-center gap-2 text-slate-900 font-semibold">
                            <UserCheck className="w-4 h-4" />
                            จัดการสถานะจัดส่ง
                          </div>
                          <p className="text-sm text-slate-500 mt-1">เปลี่ยนสถานะคำสั่งซื้อลูกค้า</p>
                        </button>
                        <button
                          onClick={() => {
                            setOpen(false);
                            router.push("/");
                          }}
                          className="w-full rounded-xl bg-blue-50 border border-blue-100 p-3 text-left hover:bg-blue-100"
                        >
                          <div className="flex items-center gap-2 text-blue-700 font-semibold">
                            <Store className="w-4 h-4" />
                            ดูหน้าร้านค้า
                          </div>
                          <p className="text-sm text-blue-600 mt-1">สลับไปมุมมองลูกค้า</p>
                        </button>
                      </div>
                    )}

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-3 text-left text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" />
                      ออกจากระบบ
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => router.push("/login")}
                className="flex items-center gap-2 rounded-xl border border-blue-600 bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <User className="w-4 h-4" />
                ลงชื่อเข้าใช้
              </button>
            )}

            <button
              onClick={() => setOpen(false)}
              className="rounded-xl p-2.5 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
