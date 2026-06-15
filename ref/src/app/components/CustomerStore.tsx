import { useState } from "react";
import {
  Search, ShoppingCart, Star, ChevronRight,
  Zap, Truck, Tag, Gift, Heart, User, LogIn,
  Home, Grid, Package, Phone, Cpu, Headphones,
  Monitor, Camera, Keyboard, Mouse, Shield, X
} from "lucide-react";

interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice: number;
  sold: number;
  rating: number;
  reviews: number;
  category: string;
  badge?: string;
  discount?: number;
  emoji: string;
  freeShipping: boolean;
}

const categories = [
  { id: "all", label: "ทั้งหมด", icon: Grid },
  { id: "computer", label: "คอมพิวเตอร์", icon: Cpu },
  { id: "audio", label: "เสียง", icon: Headphones },
  { id: "monitor", label: "จอภาพ", icon: Monitor },
  { id: "camera", label: "กล้อง", icon: Camera },
  { id: "keyboard", label: "คีย์บอร์ด", icon: Keyboard },
  { id: "mouse", label: "เมาส์", icon: Mouse },
  { id: "phone", label: "มือถือ", icon: Phone },
  { id: "protection", label: "อุปกรณ์ป้องกัน", icon: Shield },
];

const brands = ["Logitech", "Samsung", "Sony", "JBL", "ASUS", "Razer", "HyperX", "Corsair"];

const products: Product[] = [
  { id: 1, name: "เมาส์ไร้สาย Logitech MX Master 3", price: 2990, originalPrice: 3500, sold: 1245, rating: 4.9, reviews: 328, category: "mouse", badge: "ขายดี", discount: 15, emoji: "🖱️", freeShipping: true },
  { id: 2, name: "คีย์บอร์ด Mechanical RGB Razer", price: 3500, originalPrice: 4200, sold: 987, rating: 4.8, reviews: 214, category: "keyboard", badge: "ลดพิเศษ", discount: 17, emoji: "⌨️", freeShipping: true },
  { id: 3, name: "หูฟัง Gaming Wireless Sony WH-1000XM5", price: 1990, originalPrice: 2500, sold: 2341, rating: 4.7, reviews: 512, category: "audio", badge: "ขายดี", discount: 20, emoji: "🎧", freeShipping: true },
  { id: 4, name: "Monitor 24\" Full HD 144Hz ASUS", price: 4500, originalPrice: 5500, sold: 456, rating: 4.6, reviews: 189, category: "monitor", discount: 18, emoji: "🖥️", freeShipping: false },
  { id: 5, name: "Webcam HD 1080p Logitech C920", price: 1290, originalPrice: 1590, sold: 3102, rating: 4.5, reviews: 743, category: "camera", badge: "ใหม่", discount: 19, emoji: "📷", freeShipping: true },
  { id: 6, name: "แบตเตอรี่สำรอง Samsung 20000mAh", price: 890, originalPrice: 1200, sold: 5421, rating: 4.8, reviews: 1203, category: "phone", badge: "ขายดี", discount: 26, emoji: "🔋", freeShipping: true },
  { id: 7, name: "สาย USB-C ชาร์จเร็ว Anker 100W", price: 390, originalPrice: 590, sold: 8750, rating: 4.9, reviews: 2341, category: "phone", badge: "ขายดี", discount: 34, emoji: "🔌", freeShipping: true },
  { id: 8, name: "ลำโพง JBL Flip 6 Bluetooth", price: 2490, originalPrice: 2990, sold: 1567, rating: 4.7, reviews: 445, category: "audio", badge: "ลดพิเศษ", discount: 17, emoji: "🔊", freeShipping: false },
  { id: 9, name: "Mousepad Gaming XL Razer Goliathus", price: 590, originalPrice: 790, sold: 4320, rating: 4.6, reviews: 876, category: "mouse", discount: 25, emoji: "🟫", freeShipping: true },
  { id: 10, name: "RAM DDR4 8GB 3200MHz HyperX", price: 1190, originalPrice: 1490, sold: 2890, rating: 4.8, reviews: 632, category: "computer", badge: "ใหม่", discount: 20, emoji: "💾", freeShipping: true },
  { id: 11, name: "SSD 512GB Samsung 870 EVO", price: 2190, originalPrice: 2790, sold: 1234, rating: 4.9, reviews: 389, category: "computer", badge: "ขายดี", discount: 21, emoji: "💿", freeShipping: true },
  { id: 12, name: "เคสมือถือ iPhone 15 กันกระแทก", price: 290, originalPrice: 490, sold: 9800, rating: 4.5, reviews: 2890, category: "protection", badge: "ขายดี", discount: 41, emoji: "📱", freeShipping: true },
];

function StarDisplay({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star
            key={s}
            className={`w-3 h-3 ${s <= Math.floor(rating) ? "fill-orange-400 text-orange-400" : "fill-gray-200 text-gray-200"}`}
          />
        ))}
      </div>
      <span className="text-xs text-orange-500 font-medium">{rating}</span>
      <span className="text-xs text-gray-400">| {reviews.toLocaleString()}</span>
    </div>
  );
}

interface CustomerStoreProps {
  onLoginClick: () => void;
  isLoggedIn: boolean;
  userName?: string;
  onLogout: () => void;
}

export function CustomerStore({ onLoginClick, isLoggedIn, userName, onLogout }: CustomerStoreProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [sortBy, setSortBy] = useState("popular");
  const [cartCount, setCartCount] = useState(0);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [addedToCart, setAddedToCart] = useState<number | null>(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === "all" || p.category === activeCategory;
    return matchSearch && matchCat;
  }).sort((a, b) => {
    if (sortBy === "popular") return b.sold - a.sold;
    if (sortBy === "newest") return b.id - a.id;
    if (sortBy === "price_asc") return a.price - b.price;
    if (sortBy === "price_desc") return b.price - a.price;
    if (sortBy === "rating") return b.rating - a.rating;
    return 0;
  });

  const handleAddCart = (productId: number) => {
    if (!isLoggedIn) { setShowLoginPrompt(true); return; }
    setCartCount((c) => c + 1);
    setAddedToCart(productId);
    setTimeout(() => setAddedToCart(null), 1500);
  };

  const toggleWishlist = (id: number) => {
    setWishlist((w) => w.includes(id) ? w.filter((x) => x !== id) : [...w, id]);
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* ===== NAVBAR ===== */}
      <header className="bg-orange-500 sticky top-0 z-50 shadow-md">
        {/* Top row */}
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between text-xs text-orange-100">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 cursor-pointer hover:text-white"><Home className="w-3 h-3" /> หน้าแรก</span>
            <span className="cursor-pointer hover:text-white">ติดตามออเดอร์</span>
          </div>
          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <>
                <span className="text-white font-medium">สวัสดี, {userName || "ผู้ใช้"}</span>
                <button onClick={onLogout} className="hover:text-white cursor-pointer">ออกจากระบบ</button>
              </>
            ) : (
              <>
                <button onClick={onLoginClick} className="flex items-center gap-1 hover:text-white cursor-pointer font-medium">
                  <LogIn className="w-3 h-3" /> เข้าสู่ระบบ
                </button>
                <span className="text-orange-300">|</span>
                <span className="hover:text-white cursor-pointer">สมัครสมาชิก</span>
              </>
            )}
          </div>
        </div>

        {/* Search row */}
        <div className="max-w-7xl mx-auto px-4 pb-3 flex items-center gap-4">
          {/* Logo */}
          <div className="flex-shrink-0">
            <div className="bg-white rounded px-3 py-1">
              <span className="text-orange-500 font-black text-xl tracking-tight">ShopIT</span>
            </div>
          </div>

          {/* Search bar */}
          <div className="flex-1 flex">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาสินค้า..."
              className="flex-1 px-4 py-2.5 rounded-l-sm text-sm text-gray-900 focus:outline-none"
            />
            <button className="bg-orange-600 hover:bg-orange-700 px-5 py-2.5 rounded-r-sm">
              <Search className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Icons */}
          <div className="flex items-center gap-3 text-white">
            <button className="relative p-1.5 hover:bg-orange-600 rounded transition-colors">
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-yellow-400 text-orange-900 text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>
            {isLoggedIn ? (
              <button className="p-1.5 hover:bg-orange-600 rounded transition-colors">
                <User className="w-6 h-6" />
              </button>
            ) : (
              <button
                onClick={onLoginClick}
                className="flex items-center gap-2 bg-white text-orange-500 px-4 py-2 rounded-sm text-sm font-semibold hover:bg-orange-50 transition-colors"
              >
                <LogIn className="w-4 h-4" />
                เข้าสู่ระบบ
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ===== BODY ===== */}
      <main className="max-w-7xl mx-auto px-4 py-4 space-y-4">

        {/* Hero Banner */}
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2 bg-gradient-to-r from-orange-400 to-pink-500 rounded-lg h-44 flex items-center justify-between px-8 overflow-hidden relative">
            <div className="text-white">
              <p className="text-xs font-medium opacity-80 mb-1">Flash Sale วันนี้เท่านั้น!</p>
              <p className="text-3xl font-black leading-tight">ลดสูงสุด<br />50%</p>
              <button className="mt-3 bg-white text-orange-500 text-xs font-bold px-4 py-1.5 rounded-full hover:bg-orange-50 transition-colors">
                ช้อปเลย
              </button>
            </div>
            <div className="text-8xl opacity-30 absolute right-4">🛍️</div>
          </div>
          <div className="flex flex-col gap-3">
            <div className="bg-gradient-to-r from-blue-400 to-indigo-500 rounded-lg flex-1 flex items-center px-4 gap-3">
              <span className="text-3xl">🚚</span>
              <div className="text-white">
                <p className="text-xs font-bold">ส่งฟรี</p>
                <p className="text-xs opacity-80">ทั่วประเทศ</p>
              </div>
            </div>
            <div className="bg-gradient-to-r from-green-400 to-teal-500 rounded-lg flex-1 flex items-center px-4 gap-3">
              <span className="text-3xl">💰</span>
              <div className="text-white">
                <p className="text-xs font-bold">คืนเงิน</p>
                <p className="text-xs opacity-80">ภายใน 15 วัน</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Categories */}
        <div className="bg-white rounded-lg px-4 py-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
            {[
              { emoji: "⚡", label: "Flash Sale" },
              { emoji: "🚚", label: "ส่งฟรี" },
              { emoji: "🏦", label: "ธนาคาร" },
              { emoji: "🎁", label: "ของขวัญ" },
              { emoji: "💻", label: "คอม" },
              { emoji: "📱", label: "มือถือ" },
              { emoji: "🎮", label: "เกมมิ่ง" },
              { emoji: "🎧", label: "เสียง" },
              { emoji: "📷", label: "กล้อง" },
            ].map((c) => (
              <button key={c.label} className="flex flex-col items-center gap-1 min-w-[60px] hover:text-orange-500 transition-colors">
                <span className="text-2xl">{c.emoji}</span>
                <span className="text-xs text-gray-600 whitespace-nowrap">{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Brand Row */}
        <div className="bg-white rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold text-gray-900">แบรนด์ชั้นนำ</p>
            <button className="flex items-center gap-1 text-xs text-orange-500 hover:underline">
              ดูทั้งหมด <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto scrollbar-hide">
            {brands.map((b) => (
              <div
                key={b}
                className="flex-shrink-0 border border-gray-200 rounded-lg px-4 py-2 text-xs font-bold text-gray-700 hover:border-orange-400 hover:text-orange-500 cursor-pointer transition-colors bg-white"
              >
                {b}
              </div>
            ))}
          </div>
        </div>

        {/* Category Filter + Sort */}
        <div className="bg-white rounded-lg px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Category tabs */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide flex-1">
              {categories.map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
                      activeCategory === cat.id
                        ? "bg-orange-500 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-orange-50 hover:text-orange-500"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Sort */}
            <div className="flex items-center gap-1 flex-shrink-0 text-xs text-gray-500">
              <span>เรียงโดย:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-200 rounded px-2 py-1 text-xs text-gray-700 focus:outline-none focus:border-orange-400"
              >
                <option value="popular">ขายดี</option>
                <option value="newest">ใหม่</option>
                <option value="rating">คะแนน</option>
                <option value="price_asc">ราคา ต่ำ-สูง</option>
                <option value="price_desc">ราคา สูง-ต่ำ</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold text-gray-700">
              สินค้า {filtered.length} รายการ
              {activeCategory !== "all" && (
                <span className="ml-2 text-orange-500 font-normal">
                  — {categories.find((c) => c.id === activeCategory)?.label}
                </span>
              )}
            </p>
            {search && (
              <button
                onClick={() => setSearch("")}
                className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600"
              >
                <X className="w-3.5 h-3.5" /> ล้างการค้นหา
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-lg py-16 text-center">
              <p className="text-4xl mb-3">🔍</p>
              <p className="text-gray-500 font-medium">ไม่พบสินค้าที่ค้นหา</p>
              <p className="text-gray-400 text-sm mt-1">ลองค้นหาด้วยคำอื่น หรือเลือกหมวดหมู่อื่น</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {filtered.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-lg overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group relative"
                >
                  {/* Badge */}
                  {product.badge && (
                    <div className={`absolute top-2 left-2 z-10 text-xs font-bold px-1.5 py-0.5 rounded ${
                      product.badge === "ขายดี" ? "bg-red-500 text-white" :
                      product.badge === "ลดพิเศษ" ? "bg-orange-500 text-white" :
                      "bg-green-500 text-white"
                    }`}>
                      {product.badge}
                    </div>
                  )}

                  {/* Wishlist */}
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); }}
                    className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity bg-white rounded-full p-1 shadow"
                  >
                    <Heart className={`w-3.5 h-3.5 ${wishlist.includes(product.id) ? "fill-red-500 text-red-500" : "text-gray-400"}`} />
                  </button>

                  {/* Product Image */}
                  <div className="bg-gray-50 h-36 flex items-center justify-center text-5xl group-hover:scale-105 transition-transform">
                    {product.emoji}
                  </div>

                  {/* Info */}
                  <div className="p-2.5">
                    <p className="text-xs text-gray-800 line-clamp-2 leading-snug mb-1.5 min-h-[2.5rem]">
                      {product.name}
                    </p>

                    {/* Price */}
                    <div className="flex items-baseline gap-1.5 mb-1">
                      <span className="text-orange-500 font-bold text-sm">฿{product.price.toLocaleString()}</span>
                      {product.discount && (
                        <span className="text-xs bg-orange-100 text-orange-500 px-1 rounded font-medium">
                          -{product.discount}%
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 line-through mb-1.5">฿{product.originalPrice.toLocaleString()}</p>

                    {/* Rating */}
                    <StarDisplay rating={product.rating} reviews={product.reviews} />

                    {/* Sold + Shipping */}
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-xs text-gray-500">ขายแล้ว {product.sold.toLocaleString()} ชิ้น</span>
                      {product.freeShipping && (
                        <span className="text-xs text-green-600 font-medium flex items-center gap-0.5">
                          <Truck className="w-3 h-3" /> ฟรี
                        </span>
                      )}
                    </div>

                    {/* Add to Cart */}
                    <button
                      onClick={() => handleAddCart(product.id)}
                      className={`w-full mt-2 py-1.5 rounded text-xs font-medium transition-colors ${
                        addedToCart === product.id
                          ? "bg-green-500 text-white"
                          : "bg-orange-500 hover:bg-orange-600 text-white"
                      }`}
                    >
                      {addedToCart === product.id ? "✓ เพิ่มแล้ว!" : "ใส่ตะกร้า"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-400 text-xs mt-8 py-6 px-4 text-center">
        <p className="text-gray-300 font-medium mb-1">ShopIT — ระบบบริหารคลังสินค้าและขายสินค้า</p>
        <p>© 2026 All rights reserved</p>
      </footer>

      {/* Login Prompt Modal */}
      {showLoginPrompt && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-xl text-center">
            <div className="text-5xl mb-3">🛒</div>
            <h3 className="font-bold text-gray-900 mb-2">กรุณาเข้าสู่ระบบก่อน</h3>
            <p className="text-sm text-gray-500 mb-5">เข้าสู่ระบบเพื่อเพิ่มสินค้าลงตะกร้า</p>
            <div className="flex gap-3">
              <button onClick={() => setShowLoginPrompt(false)} className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200">
                ยกเลิก
              </button>
              <button
                onClick={() => { setShowLoginPrompt(false); onLoginClick(); }}
                className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600"
              >
                เข้าสู่ระบบ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
