"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { Search, Plus, Pencil, Trash2, ChevronLeft, ChevronRight, Save, X } from "lucide-react";

const emptyForm = {
  product_name: "",
  brand_name: "",
  category: "",
  description: "",
  features: "",
  specifications: "",
  warranty_info: "",
  package_contents: "",
  video_url: "",
  unit_name: "",
  price_buy: "",
  price_sell: "",
  supplier_id: "",
  sku: "",
  image_url: "",
  image_urls: "",
};

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/products", {
        params: {
          page,
          limit: 10,
          search: search || undefined,
        },
      });
      setProducts(response.data.data || []);
      setTotalPages(response.data.meta?.totalPages || 1);
    } catch (error) {
      console.error("Failed to fetch products", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    const response = await api.get("/suppliers", { params: { limit: 100 } });
    setSuppliers(response.data.data || []);
  };

  useEffect(() => {
    fetchProducts();
  }, [page, search]);

  useEffect(() => {
    fetchSuppliers().catch((error) => console.error(error));
  }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setFormOpen(true);
  };

  const openEdit = (product: any) => {
    setForm({
      product_name: product.product_name,
      brand_name: product.brand_name || "",
      category: product.category || "",
      description: product.description || "",
      features: product.features || "",
      specifications: product.specifications || "",
      warranty_info: product.warranty_info || "",
      package_contents: product.package_contents || "",
      video_url: product.video_url || "",
      unit_name: product.unit_name,
      price_buy: String(product.price_buy),
      price_sell: String(product.price_sell),
      supplier_id: String(product.supplier_id),
      sku: product.sku || "",
      image_url: product.productImages?.[0]?.image_url || product.image_url || "",
      image_urls: (product.productImages?.map((image: any) => image.image_url) || []).join("\n"),
    });
    setEditingId(product.id);
    setFormOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage("");

    try {
      const payload = {
        ...form,
        price_buy: Number(form.price_buy),
        price_sell: Number(form.price_sell),
        supplier_id: Number(form.supplier_id),
        product_images: form.image_urls
          .split(/\n|,/)
          .map((url) => url.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await api.patch(`/products/${editingId}`, payload);
        setMessage("แก้ไขสินค้าสำเร็จ");
      } else {
        await api.post("/products", payload);
        setMessage("เพิ่มสินค้าสำเร็จ");
      }

      setFormOpen(false);
      await fetchProducts();
    } catch (error: any) {
      setMessage(error.response?.data?.message || "บันทึกสินค้าไม่สำเร็จ");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("ยืนยันลบสินค้ารายการนี้?")) return;

    try {
      await api.delete(`/products/${id}`);
      setMessage("ลบสินค้าสำเร็จ");
      await fetchProducts();
    } catch (error: any) {
      setMessage(error.response?.data?.message || "ลบสินค้าไม่สำเร็จ");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">จัดการสินค้า</h2>
          <p className="text-slate-500 mt-1">เพิ่ม แก้ไข ลบสินค้า และใส่รูปสินค้าด้วย URL</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
          <Plus className="w-4 h-4" />
          เพิ่มสินค้าใหม่
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-700">
          {message}
        </div>
      )}

      {formOpen && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-900">{editingId ? "แก้ไขสินค้า" : "เพิ่มสินค้าใหม่"}</h3>
            <button onClick={() => setFormOpen(false)} className="text-slate-400 hover:text-slate-700">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <input value={form.product_name} onChange={(e) => setForm({ ...form, product_name: e.target.value })} placeholder="ชื่อสินค้า" className="rounded-lg border border-slate-200 px-3 py-2" required />
            <input value={form.brand_name} onChange={(e) => setForm({ ...form, brand_name: e.target.value })} placeholder="แบรนด์" className="rounded-lg border border-slate-200 px-3 py-2" />
            <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="หมวดหมู่" className="rounded-lg border border-slate-200 px-3 py-2" />
            <input value={form.unit_name} onChange={(e) => setForm({ ...form, unit_name: e.target.value })} placeholder="หน่วยนับ เช่น ขวด/ชิ้น" className="rounded-lg border border-slate-200 px-3 py-2" required />
            <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="SKU" className="rounded-lg border border-slate-200 px-3 py-2" />
            <input value={form.video_url} onChange={(e) => setForm({ ...form, video_url: e.target.value })} placeholder="URL วิดีโอสินค้า" className="rounded-lg border border-slate-200 px-3 py-2" />
            <input value={form.price_buy} onChange={(e) => setForm({ ...form, price_buy: e.target.value })} placeholder="ราคาทุน" type="number" min="0" className="rounded-lg border border-slate-200 px-3 py-2" required />
            <input value={form.price_sell} onChange={(e) => setForm({ ...form, price_sell: e.target.value })} placeholder="ราคาขาย" type="number" min="0" className="rounded-lg border border-slate-200 px-3 py-2" required />
            <select value={form.supplier_id} onChange={(e) => setForm({ ...form, supplier_id: e.target.value })} className="rounded-xl border border-slate-200 bg-white px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" required>
              <option value="">เลือกผู้จัดจำหน่าย</option>
              {suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.supplier_name}
                </option>
              ))}
            </select>
            <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="URL รูปหลักสินค้า" className="rounded-lg border border-slate-200 px-3 py-2" />
            <textarea value={form.image_urls} onChange={(e) => setForm({ ...form, image_urls: e.target.value })} placeholder="URL รูปเพิ่มเติม แยกด้วย Enter หรือ comma" className="lg:col-span-2 rounded-lg border border-slate-200 px-3 py-2" rows={3} />
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="รายละเอียดสินค้าแบบ Rich Text / HTML" className="lg:col-span-3 rounded-lg border border-slate-200 px-3 py-2" rows={4} />
            <textarea value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} placeholder="จุดเด่นสินค้า แยกบรรทัด" className="rounded-lg border border-slate-200 px-3 py-2" rows={4} />
            <textarea value={form.specifications} onChange={(e) => setForm({ ...form, specifications: e.target.value })} placeholder="สเปคสินค้า เช่น Panel: IPS, Refresh Rate: 144Hz" className="rounded-lg border border-slate-200 px-3 py-2" rows={4} />
            <textarea value={form.warranty_info} onChange={(e) => setForm({ ...form, warranty_info: e.target.value })} placeholder="ข้อมูลการรับประกัน" className="rounded-lg border border-slate-200 px-3 py-2" rows={3} />
            <textarea value={form.package_contents} onChange={(e) => setForm({ ...form, package_contents: e.target.value })} placeholder="อุปกรณ์ภายในกล่อง" className="rounded-lg border border-slate-200 px-3 py-2" rows={3} />
            <button type="submit" className="lg:col-span-1 flex items-center justify-center gap-2 rounded-lg bg-blue-600 text-white px-4 py-2 font-semibold hover:bg-blue-700">
              <Save className="w-4 h-4" />
              บันทึกสินค้า
            </button>
          </form>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="ค้นหาชื่อสินค้า หรือ SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">สินค้า</th>
                <th className="px-6 py-4">SKU</th>
                <th className="px-6 py-4">ราคาทุน</th>
                <th className="px-6 py-4">ราคาขาย</th>
                <th className="px-6 py-4">ผู้จัดจำหน่าย</th>
                <th className="px-6 py-4 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    กำลังโหลดข้อมูล...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    ไม่พบข้อมูลสินค้า
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      <div className="flex items-center gap-3">
                        {product.productImages?.[0]?.image_url || product.image_url ? (
                          <img src={product.productImages?.[0]?.image_url || product.image_url} alt="" className="w-10 h-10 rounded-lg object-cover bg-slate-100" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                            <Search className="w-5 h-5" />
                          </div>
                        )}
                        <div>
                          <div>{product.product_name}</div>
                          <div className="text-xs text-slate-500">{product.unit_name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-mono text-xs">{product.sku || "-"}</td>
                    <td className="px-6 py-4 text-slate-600">฿{Number(product.price_buy).toLocaleString()}</td>
                    <td className="px-6 py-4 text-slate-900 font-medium">฿{Number(product.price_sell).toLocaleString()}</td>
                    <td className="px-6 py-4 text-slate-600">{product.supplier?.supplier_name || "-"}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEdit(product)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(product.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-slate-100 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            หน้า {page} จาก {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
