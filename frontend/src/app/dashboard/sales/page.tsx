"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/axios";
import { ShoppingCart, Package, Users, User, Plus, AlertCircle, TrendingUp } from "lucide-react";

interface Customer {
  id: number;
  customer_name: string;
  phone?: string;
  email?: string;
}

interface Product {
  id: number;
  product_name: string;
  unit_name: string;
  price_sell: number;
  sku?: string;
}

interface AppUser {
  id: number;
  username: string;
  role?: {
    role_name: string;
  };
}

interface SalesOrder {
  id: number;
  order_number: string;
  order_date: string;
  total_amount: number;
  status: string;
  customer?: Customer;
  user?: AppUser;
  orderDetails?: Array<{
    id: number;
    product_id: number;
    qty: number;
    unit_snapshot: string;
    price_snapshot: number;
    subtotal: number;
    product?: Product;
  }>;
}

export default function SalesPage() {
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [qty, setQty] = useState("1");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const fetchReferenceData = async () => {
    try {
      const [customersRes, productsRes, usersRes] = await Promise.all([
        api.get("/customers", { params: { limit: 100 } }),
        api.get("/products", { params: { limit: 100 } }),
        api.get("/users", { params: { limit: 100 } }),
      ]);

      setCustomers(customersRes.data.data || []);
      setProducts(productsRes.data.data || []);
      setUsers(usersRes.data.data || []);

      if (customersRes.data.data?.[0]) setSelectedCustomerId(String(customersRes.data.data[0].id));
      if (usersRes.data.data?.[0]) setSelectedUserId(String(usersRes.data.data[0].id));
      if (productsRes.data.data?.[0]) setSelectedProductId(String(productsRes.data.data[0].id));
    } catch (error) {
      console.error("Failed to fetch sales reference data", error);
      setMessage("ไม่สามารถโหลดข้อมูลลูกค้า สินค้า หรือผู้ใช้งานได้");
    }
  };

  const fetchSalesOrders = async () => {
    try {
      const response = await api.get("/sales-orders");
      setSalesOrders(response.data || []);
    } catch (error) {
      console.error("Failed to fetch sales orders", error);
      setMessage("ไม่สามารถโหลดรายการขายได้");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      await fetchReferenceData();
      await fetchSalesOrders();
    };

    fetchData();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    try {
      await api.post("/sales-orders", {
        customer_id: Number(selectedCustomerId),
        user_id: Number(selectedUserId),
        orderDetails: [
          {
            product_id: Number(selectedProductId),
            qty: Number(qty),
          },
        ],
      });

      setMessage("สร้างคำสั่งขายสำเร็จ");
      await fetchSalesOrders();
      setQty("1");
    } catch (error: any) {
      setMessage(error.response?.data?.message || "สร้างคำสั่งขายไม่สำเร็จ");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (value?: string) => {
    if (!value) return "-";
    return new Date(value).toLocaleString("th-TH");
  };

  const selectedProduct = products.find((product) => product.id === Number(selectedProductId));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">ขายสินค้า</h2>
        <p className="text-slate-500 mt-1">สร้างคำสั่งขายและดูประวัติการขาย</p>
      </div>

      {message && (
        <div className={`p-4 rounded-xl border ${message.includes("สำเร็จ") ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-red-50 border-red-200 text-red-700"}`}>
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white border border-slate-200 rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">สร้างคำสั่งขาย</h3>
              <p className="text-sm text-slate-500">ตัดสต็อกทันทีเมื่อกดบันทึก</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ลูกค้า</label>
              <select
                value={selectedCustomerId}
                onChange={(event) => setSelectedCustomerId(event.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.customer_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ผู้ขาย</label>
              <select
                value={selectedUserId}
                onChange={(event) => setSelectedUserId(event.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.username}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">สินค้า</label>
              <select
                value={selectedProductId}
                onChange={(event) => {
                  setSelectedProductId(event.target.value);
                  setQty("1");
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.product_name} - ฿{Number(product.price_sell).toLocaleString()} / {product.unit_name}
                  </option>
                ))}
              </select>
              {selectedProduct && (
                <p className="text-xs text-slate-500 mt-1">SKU: {selectedProduct.sku || "-"} | ราคาขาย: ฿{Number(selectedProduct.price_sell).toLocaleString()}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">จำนวน</label>
              <input
                type="number"
                min="1"
                value={qty}
                onChange={(event) => setQty(event.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !selectedCustomerId || !selectedUserId || !selectedProductId}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              <Plus className="w-4 h-4" />
              {isSubmitting ? "กำลังบันทึก..." : "บันทึกคำสั่งขาย"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900">ประวัติคำสั่งขาย</h3>
                <p className="text-sm text-slate-500">รวม {salesOrders.length} รายการ</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Package className="w-4 h-4" />
              <Users className="w-4 h-4" />
              <User className="w-4 h-4" />
            </div>
          </div>

          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="px-6 py-12 text-center text-slate-400">กำลังโหลดข้อมูล...</div>
            ) : salesOrders.length === 0 ? (
              <div className="px-6 py-12 text-center text-slate-400">
                <AlertCircle className="w-10 h-10 mx-auto mb-3 opacity-60" />
                ยังไม่มีคำสั่งขาย
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4">เลขที่</th>
                    <th className="px-6 py-4">ลูกค้า</th>
                    <th className="px-6 py-4">สินค้า</th>
                    <th className="px-6 py-4">ผู้ขาย</th>
                    <th className="px-6 py-4 text-right">ยอดรวม</th>
                    <th className="px-6 py-4">สถานะ</th>
                    <th className="px-6 py-4">วันที่</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {salesOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-mono text-slate-700">{order.order_number}</td>
                      <td className="px-6 py-4 text-slate-900">{order.customer?.customer_name || "-"}</td>
                      <td className="px-6 py-4 text-slate-600">
                        {order.orderDetails?.map((detail) => (
                          <div key={detail.id}>
                            {detail.product?.product_name || "สินค้า"} x {detail.qty}
                          </div>
                        ))}
                      </td>
                      <td className="px-6 py-4 text-slate-600">{order.user?.username || "-"}</td>
                      <td className="px-6 py-4 text-right font-semibold text-slate-900">฿{Number(order.total_amount).toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{formatDate(order.order_date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
