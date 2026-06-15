import { useState } from "react";
import { Star, Search, ShoppingBag, MessageSquare, TrendingUp, Users, Plus, Edit, Trash2 } from "lucide-react";

interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  avatar: string;
  totalOrders: number;
  totalSpent: number;
  totalItems: number;
  rating: number;
  reviews: number;
  lastPurchase: string;
  topProduct: string;
  status: "vip" | "regular" | "new";
}

const initialCustomers: Customer[] = [
  {
    id: 1,
    name: "คุณสมชาย ใจดี",
    phone: "081-234-5678",
    email: "somchai@email.com",
    avatar: "ส",
    totalOrders: 24,
    totalSpent: 48900,
    totalItems: 87,
    rating: 4.9,
    reviews: 22,
    lastPurchase: "2026-06-10",
    topProduct: "เมาส์ไร้สาย Logitech",
    status: "vip",
  },
  {
    id: 2,
    name: "บริษัท ABC จำกัด",
    phone: "02-345-6789",
    email: "purchase@abc.co.th",
    avatar: "A",
    totalOrders: 18,
    totalSpent: 125000,
    totalItems: 210,
    rating: 4.7,
    reviews: 15,
    lastPurchase: "2026-06-09",
    topProduct: "Monitor 24\" Full HD",
    status: "vip",
  },
  {
    id: 3,
    name: "ร้าน IT Shop",
    phone: "089-456-7890",
    email: "itshop@gmail.com",
    avatar: "I",
    totalOrders: 12,
    totalSpent: 67400,
    totalItems: 145,
    rating: 4.5,
    reviews: 11,
    lastPurchase: "2026-06-08",
    topProduct: "คีย์บอร์ด Mechanical RGB",
    status: "regular",
  },
  {
    id: 4,
    name: "คุณนภา รักเรียน",
    phone: "090-567-8901",
    email: "napa@email.com",
    avatar: "น",
    totalOrders: 6,
    totalSpent: 18700,
    totalItems: 19,
    rating: 4.8,
    reviews: 6,
    lastPurchase: "2026-06-07",
    topProduct: "หูฟัง Gaming Wireless",
    status: "regular",
  },
  {
    id: 5,
    name: "บริษัท XYZ Co.",
    phone: "02-678-9012",
    email: "info@xyz.co.th",
    avatar: "X",
    totalOrders: 3,
    totalSpent: 9800,
    totalItems: 12,
    rating: 4.3,
    reviews: 3,
    lastPurchase: "2026-06-05",
    topProduct: "Webcam HD 1080p",
    status: "new",
  },
  {
    id: 6,
    name: "คุณวิชัย มั่งมี",
    phone: "091-789-0123",
    email: "wichai@email.com",
    avatar: "ว",
    totalOrders: 1,
    totalSpent: 2990,
    totalItems: 1,
    rating: 5.0,
    reviews: 1,
    lastPurchase: "2026-06-04",
    topProduct: "เมาส์ไร้สาย Logitech",
    status: "new",
  },
];

const statusConfig = {
  vip: { label: "VIP", bg: "bg-yellow-100", text: "text-yellow-700", border: "border-yellow-300" },
  regular: { label: "ลูกค้าประจำ", bg: "bg-blue-100", text: "text-blue-700", border: "border-blue-300" },
  new: { label: "ลูกค้าใหม่", bg: "bg-green-100", text: "text-green-700", border: "border-green-300" },
};

const avatarColors = [
  "bg-orange-500", "bg-blue-500", "bg-purple-500",
  "bg-pink-500", "bg-teal-500", "bg-red-500",
];

function StarRating({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-3.5 h-3.5 ${
              star <= Math.floor(rating)
                ? "fill-orange-400 text-orange-400"
                : star - 0.5 <= rating
                ? "fill-orange-200 text-orange-400"
                : "fill-gray-200 text-gray-300"
            }`}
          />
        ))}
      </div>
      <span className="text-xs font-semibold text-orange-500">{rating.toFixed(1)}</span>
      <span className="text-xs text-gray-400">({reviews} รีวิว)</span>
    </div>
  );
}

export function Customers() {
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "" });

  const filtered = customers.filter((c) => {
    const matchSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || c.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const totalRevenue = customers.reduce((s, c) => s + c.totalSpent, 0);
  const totalItems = customers.reduce((s, c) => s + c.totalItems, 0);
  const totalReviews = customers.reduce((s, c) => s + c.reviews, 0);
  const avgRating = (customers.reduce((s, c) => s + c.rating, 0) / customers.length).toFixed(1);

  const openAdd = () => {
    setForm({ name: "", phone: "", email: "" });
    setEditing(null);
    setShowModal(true);
  };

  const openEdit = (c: Customer) => {
    setForm({ name: c.name, phone: c.phone, email: c.email });
    setEditing(c);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      setCustomers(customers.map((c) => c.id === editing.id ? { ...c, ...form } : c));
    } else {
      const newC: Customer = {
        id: Date.now(),
        ...form,
        avatar: form.name.charAt(0),
        totalOrders: 0,
        totalSpent: 0,
        totalItems: 0,
        rating: 0,
        reviews: 0,
        lastPurchase: "-",
        topProduct: "-",
        status: "new",
      };
      setCustomers([...customers, newC]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: number, name: string) => {
    if (confirm(`ต้องการลบลูกค้า "${name}" ใช่หรือไม่?`)) {
      setCustomers(customers.filter((c) => c.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">จัดการลูกค้า</h2>
          <p className="text-gray-500 mt-1">ลูกค้าทั้งหมด {customers.length} ราย</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          เพิ่มลูกค้าใหม่
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
          <div className="bg-orange-100 p-2.5 rounded-lg">
            <Users className="w-5 h-5 text-orange-500" />
          </div>
          <div>
            <p className="text-xs text-gray-500">ลูกค้าทั้งหมด</p>
            <p className="text-xl font-bold text-gray-900">{customers.length}</p>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
          <div className="bg-blue-100 p-2.5 rounded-lg">
            <ShoppingBag className="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <p className="text-xs text-gray-500">ขายได้ทั้งหมด</p>
            <p className="text-xl font-bold text-gray-900">{totalItems.toLocaleString()} ชิ้น</p>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
          <div className="bg-green-100 p-2.5 rounded-lg">
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <div>
            <p className="text-xs text-gray-500">ยอดขายรวม</p>
            <p className="text-xl font-bold text-gray-900">฿{totalRevenue.toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
          <div className="bg-yellow-100 p-2.5 rounded-lg">
            <MessageSquare className="w-5 h-5 text-yellow-500" />
          </div>
          <div>
            <p className="text-xs text-gray-500">รีวิวเฉลี่ย</p>
            <div className="flex items-center gap-1">
              <p className="text-xl font-bold text-gray-900">{avgRating}</p>
              <Star className="w-4 h-4 fill-orange-400 text-orange-400" />
              <span className="text-xs text-gray-400">({totalReviews})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="ค้นหาชื่อ, เบอร์โทร, อีเมล..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>
        <div className="flex gap-2">
          {["all", "vip", "regular", "new"].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                filterStatus === s
                  ? "bg-orange-500 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {s === "all" ? "ทั้งหมด" : s === "vip" ? "VIP" : s === "regular" ? "ประจำ" : "ใหม่"}
            </button>
          ))}
        </div>
      </div>

      {/* Customer Cards — Shopee style */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">ไม่พบลูกค้าที่ค้นหา</p>
          <p className="text-gray-400 text-sm mt-1">ลองเปลี่ยนคำค้นหาหรือตัวกรอง</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((customer, idx) => {
            const st = statusConfig[customer.status];
            const avatarBg = avatarColors[idx % avatarColors.length];
            return (
              <div
                key={customer.id}
                className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow group"
              >
                {/* Card Top — avatar + badge */}
                <div className="bg-gradient-to-r from-orange-50 to-amber-50 px-4 pt-4 pb-3 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-full ${avatarBg} text-white flex items-center justify-center text-lg font-bold shadow`}>
                      {customer.avatar}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm leading-tight">{customer.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{customer.phone}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${st.bg} ${st.text} ${st.border}`}>
                    {st.label}
                  </span>
                </div>

                {/* Sold + Reviews — Shopee style */}
                <div className="px-4 py-3 border-b border-gray-100">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <ShoppingBag className="w-4 h-4 text-orange-400" />
                      <span className="text-sm">ขายได้</span>
                      <span className="text-sm font-bold text-orange-500">{customer.totalItems.toLocaleString()} ชิ้น</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-400 text-xs">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{customer.reviews} รีวิว</span>
                    </div>
                  </div>
                  <StarRating rating={customer.rating} reviews={customer.reviews} />
                </div>

                {/* Stats */}
                <div className="px-4 py-3 grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-lg p-2.5 text-center">
                    <p className="text-xs text-gray-500">ออเดอร์</p>
                    <p className="text-base font-bold text-gray-900">{customer.totalOrders}</p>
                    <p className="text-xs text-gray-400">ครั้ง</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2.5 text-center">
                    <p className="text-xs text-gray-500">ยอดซื้อรวม</p>
                    <p className="text-base font-bold text-green-600">฿{(customer.totalSpent / 1000).toFixed(1)}K</p>
                    <p className="text-xs text-gray-400">บาท</p>
                  </div>
                </div>

                {/* Bottom — last purchase + actions */}
                <div className="px-4 pb-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-400">ซื้อล่าสุด: {customer.lastPurchase}</p>
                    <p className="text-xs text-gray-500 mt-0.5 truncate max-w-[160px]">
                      สินค้าหลัก: {customer.topProduct}
                    </p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEdit(customer)}
                      className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4 text-blue-500" />
                    </button>
                    <button
                      onClick={() => handleDelete(customer.id, customer.name)}
                      className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-lg font-bold text-gray-900 mb-5">
              {editing ? "แก้ไขข้อมูลลูกค้า" : "เพิ่มลูกค้าใหม่"}
            </h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อลูกค้า / บริษัท</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="เช่น คุณสมชาย ใจดี"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">เบอร์โทร</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="เช่น 081-234-5678"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">อีเมล</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="เช่น email@example.com"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 text-sm font-medium"
                >
                  บันทึก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
