"use client";

import { useEffect, useState } from "react";
import { Package, ShoppingCart, Users, TrendingUp, AlertCircle } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { api } from "@/lib/axios";

const defaultStats = [
  { label: "ยอดขายทั้งหมด", value: "฿0", change: "0%", icon: ShoppingCart, color: "text-emerald-600", bgColor: "bg-emerald-50" },
  { label: "สินค้าคงเหลือ", value: "0", change: "0%", icon: Package, color: "text-blue-600", bgColor: "bg-blue-50" },
  { label: "ลูกค้าทั้งหมด", value: "0", change: "0%", icon: Users, color: "text-violet-600", bgColor: "bg-violet-50" },
  { label: "ยอดสั่งซื้อเข้า", value: "฿0", change: "0%", icon: TrendingUp, color: "text-amber-600", bgColor: "bg-amber-50" },
];

export default function DashboardPage() {
  const [stats, setStats] = useState(defaultStats);
  const [lowStockItems, setLowStockItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, inventoryRes] = await Promise.all([
          api.get("/dashboard/summary"),
          api.get("/dashboard/inventory-analytics"),
        ]);

        const summary = summaryRes.data;
        const inventory = inventoryRes.data;

        setStats([
          { 
            label: "ยอดขายทั้งหมด", 
            value: `฿${summary.totalSales.toLocaleString()}`, 
            change: "Active", 
            icon: ShoppingCart, 
            color: "text-emerald-600", 
            bgColor: "bg-emerald-50" 
          },
          { 
            label: "สินค้าคงเหลือ", 
            value: summary.totalInventory.toLocaleString(), 
            change: "Units", 
            icon: Package, 
            color: "text-blue-600", 
            bgColor: "bg-blue-50" 
          },
          { 
            label: "ลูกค้าทั้งหมด", 
            value: summary.totalCustomers.toLocaleString(), 
            change: "Users", 
            icon: Users, 
            color: "text-violet-600", 
            bgColor: "bg-violet-50" 
          },
          { 
            label: "ยอดสั่งซื้อเข้า", 
            value: `฿${summary.totalPurchaseOrders.toLocaleString()}`, 
            change: "Total", 
            icon: TrendingUp, 
            color: "text-amber-600", 
            bgColor: "bg-amber-50" 
          },
        ]);

        setLowStockItems(inventory.lowStockItems || []);
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <p className="text-slate-500 mt-1">ภาพรวมของระบบคลังสินค้า</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
                  <h3 className="mt-2 text-3xl font-bold text-slate-900">{stat.value}</h3>
                  <p className="text-xs text-slate-400 mt-2 font-medium uppercase tracking-wider">{stat.change}</p>
                </div>
                <div className={`${stat.bgColor} ${stat.color} p-3 rounded-xl`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">สถิติภาพรวม</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={[
              { name: "สินค้า", value: stats[1].value },
              { name: "ลูกค้า", value: stats[2].value },
            ]}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis stroke="#64748b" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip 
                cursor={{ fill: '#f1f5f9' }}
                contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} 
              />
              <Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={60} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <h3 className="text-lg font-semibold text-slate-900">สินค้าใกล้หมด</h3>
          </div>
          <div className="space-y-3">
            {lowStockItems.length > 0 ? (
              lowStockItems.map((alert: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{alert.product?.product_name || "Unknown Product"}</p>
                    <p className="text-xs text-slate-500 mt-1">คงเหลือ: {alert.quantity} ชิ้น</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-red-600 border border-red-100">
                    ต่ำกว่าเกณฑ์
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-400 text-sm">ไม่มีสินค้าใกล้หมด</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}