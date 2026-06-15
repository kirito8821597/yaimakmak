"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import CustomerNavbar from "@/components/CustomerNavbar";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { ShoppingCart, Trash2, Plus, Minus, Truck, CreditCard } from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { items, updateQuantity, removeItem, clear } = useCartStore();
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal > 0 ? 0 : 0;
  const total = subtotal + shipping;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent("/cart")}`);
      return;
    }

    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await api.post("/storefront/orders", {
        customerName,
        phone,
        email: email || undefined,
        address,
        orderDetails: items.map((item) => ({
          product_id: item.id,
          qty: item.quantity,
        })),
      });

      clear();
      setMessage(`ชำระสำเร็จ คำสั่งซื้อ ${response.data.orderNumber}`);
      router.push(`/orders/${response.data.orderNumber}`);
    } catch (error: any) {
      setMessage(error.response?.data?.message || "ชำระสินค้าไม่สำเร็จ");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <ShoppingCart className="mx-auto w-14 h-14 text-slate-300" />
          <h1 className="mt-4 text-2xl font-bold text-slate-900">ตะกร้าว่าง</h1>
          <p className="mt-2 text-slate-500">เลือกสินค้าจากหน้าร้านค้าแล้วกดใส่ตะกร้า</p>
          <button onClick={() => router.push("/")} className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-white font-semibold hover:bg-blue-700">
            กลับไปเลือกสินค้า
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <CustomerNavbar />
      <div className="p-6">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">ตะกร้าสินค้า</h1>

      {message && (
        <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-700">
          {message}
        </div>
      )}

      {!user && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
          กรุณาลงชื่อเข้าใช้ก่อนชำระสินค้า{" "}
          <button onClick={() => router.push(`/login?redirect=${encodeURIComponent("/cart")}`)} className="underline font-semibold">
            เข้าสู่ระบบ
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4 flex gap-4">
                <div className="w-20 h-20 rounded-xl bg-slate-100 flex items-center justify-center text-slate-300 shrink-0">
                  {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-xl" /> : <ShoppingCart className="w-8 h-8" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-900 truncate">{item.name}</h3>
                  <p className="text-sm text-slate-500 mt-1">฿{item.price.toLocaleString()} / {item.unit}</p>
                  <div className="mt-3 flex items-center gap-3">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-8 h-8 rounded-lg border border-slate-200 hover:bg-slate-50"
                    >
                      <Minus className="w-4 h-4 mx-auto" />
                    </button>
                    <span className="w-8 text-center font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-8 h-8 rounded-lg border border-slate-200 hover:bg-slate-50"
                    >
                      <Plus className="w-4 h-4 mx-auto" />
                    </button>
                    <button onClick={() => removeItem(item.id)} className="ml-auto text-red-600 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-slate-900">฿{(item.price * item.quantity).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sticky top-24">
              <h2 className="text-lg font-bold text-slate-900 mb-4">สรุปคำสั่งซื้อ</h2>
              <div className="space-y-3 text-sm text-slate-600">
                <div className="flex justify-between">
                  <span>ค่าสินค้า</span>
                  <span>฿{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>ค่าจัดส่ง</span>
                  <span className="text-emerald-600">ฟรี</span>
                </div>
                <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-bold text-slate-900">
                  <span>รวมทั้งสิ้น</span>
                  <span>฿{total.toLocaleString()}</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-3">
                <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="ชื่อผู้รับ" className="w-full rounded-xl border border-slate-200 px-3 py-2" required />
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="เบอร์โทร" className="w-full rounded-xl border border-slate-200 px-3 py-2" required />
                <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="อีเมล" className="w-full rounded-xl border border-slate-200 px-3 py-2" type="email" />
                <textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="ที่อยู่จัดส่ง" className="w-full rounded-xl border border-slate-200 px-3 py-2" rows={3} required />
                <button disabled={isSubmitting || !user} className="w-full rounded-xl bg-blue-600 text-white py-3 font-bold hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  {isSubmitting ? "กำลังชำระ..." : "ชำระสินค้า"}
                </button>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Truck className="w-4 h-4" />
                  สามารถติดตามสถานะการจัดส่งได้หลังชำระ
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      </div>
    </main>
  );
}
