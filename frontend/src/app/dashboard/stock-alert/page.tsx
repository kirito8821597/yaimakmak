"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/axios";
import { AlertTriangle, Package, TrendingUp, Search } from "lucide-react";

interface InventoryItem {
  id: number;
  quantity: number;
  location: string;
  product?: {
    id: number;
    product_name: string;
    unit_name: string;
    sku?: string;
  };
}

export default function StockAlertPage() {
  const [lowStockItems, setLowStockItems] = useState<InventoryItem[]>([]);
  const [topInventoryItems, setTopInventoryItems] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const response = await api.get("/dashboard/inventory-analytics");
        setLowStockItems(response.data.lowStockItems || []);
        setTopInventoryItems(response.data.topInventoryItems || []);
      } catch (error) {
        console.error("Failed to fetch inventory analytics", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">แจ้งเตือนสต็อก</h2>
        <p className="text-slate-500 mt-1">สินค้าคงเหลือต่ำกว่าเกณฑ์และสินค้าที่สต็อกสูงสุด</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">สินค้าใกล้หมด</h3>
              <p className="text-sm text-slate-500">ต่ำกว่า 10 ชิ้น</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {isLoading ? (
              <div className="px-6 py-12 text-center text-slate-400">กำลังโหลดข้อมูล...</div>
            ) : lowStockItems.length > 0 ? (
              lowStockItems.map((item) => (
                <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                      <Package className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 truncate">{item.product?.product_name || "Unknown Product"}</p>
                      <p className="text-xs text-slate-500 truncate">SKU: {item.product?.sku || "-"} / {item.product?.unit_name || "unit"}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-lg font-bold text-red-600">{item.quantity}</p>
                    <p className="text-xs text-slate-500">{item.location}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-6 py-12 text-center text-slate-400">ไม่มีสินค้าใกล้หมด</div>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">สต็อกสูงสุด</h3>
              <p className="text-sm text-slate-500">10 รายการแรก</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {isLoading ? (
              <div className="px-6 py-12 text-center text-slate-400">กำลังโหลดข้อมูล...</div>
            ) : topInventoryItems.length > 0 ? (
              topInventoryItems.map((item) => (
                <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                      <Search className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 truncate">{item.product?.product_name || "Unknown Product"}</p>
                      <p className="text-xs text-slate-500 truncate">SKU: {item.product?.sku || "-"} / {item.product?.unit_name || "unit"}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-lg font-bold text-emerald-600">{item.quantity}</p>
                    <p className="text-xs text-slate-500">{item.location}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-6 py-12 text-center text-slate-400">ไม่มีข้อมูลสต็อก</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
