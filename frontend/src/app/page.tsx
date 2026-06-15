"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import {
  Search,
  ShoppingCart,
  Star,
  Bell,
  User,
  ChevronRight,
  Package,
  Store,
  Flame,
  Sparkles,
  ArrowRight,
  LogOut,
} from "lucide-react";

interface StorefrontProduct {
  id: number;
  name: string;
  sku?: string;
  slug: string;
  image?: string;
  price: number;
  originalPrice: number;
  discount: number;
  category: string;
  unit: string;
  stock: number;
  rating: number;
  soldCount: number;
  freeShipping: boolean;
  isFeatured: boolean;
  supplier?: {
    id: number;
    name: string;
  } | null;
  createdAt: string;
}

interface StorefrontBrand {
  id: number;
  supplier_name: string;
}

const sortOptions = [
  { value: "best", label: "ขายดี" },
  { value: "new", label: "ใหม่ล่าสุด" },
  { value: "priceAsc", label: "ราคาต่ำไปสูง" },
  { value: "priceDesc", label: "ราคาสูงไปต่ำ" },
  { value: "rating", label: "คะแนนสูงสุด" },
];

export default function StorefrontPage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { items: cartItems, addItem } = useCartStore();
  const [products, setProducts] = useState<StorefrontProduct[]>([]);
  const [categories, setCategories] = useState<string[]>(["ทั้งหมด"]);
  const [brands, setBrands] = useState<StorefrontBrand[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ทั้งหมด");
  const [sortBy, setSortBy] = useState("best");
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [productsRes, categoriesRes, brandsRes] = await Promise.all([
          api.get("/storefront/products", { params: { limit: 100, search, category: selectedCategory, sort: sortBy } }),
          api.get("/storefront/categories"),
          api.get("/storefront/brands"),
        ]);

        setProducts(productsRes.data.data || []);
        setCategories(categoriesRes.data || ["ทั้งหมด"]);
        setBrands(brandsRes.data || []);
      } catch (error) {
        console.error("Failed to fetch storefront data", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [search, selectedCategory, sortBy]);

  const suggestions = useMemo(() => {
    if (!search.trim()) return [];
    return products
      .filter((product) => product.name.toLowerCase().includes(search.trim().toLowerCase()))
      .slice(0, 5)
      .map((product) => product.name);
  }, [products, search]);

  const addToCart = (product: StorefrontProduct) => {
    setIsAdding(product.id);
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      unit: product.unit,
    }, 1);
    window.setTimeout(() => setIsAdding(null), 500);
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 py-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => router.push("/")}
                className="flex items-center gap-2 rounded-lg text-blue-600 hover:bg-blue-50 px-2 py-1"
              >
                <Store className="w-7 h-7" />
                <span className="text-xl font-black tracking-tight">WAREHOUSE</span>
              </button>
              {user?.role?.role_name === "Admin" && (
                <button
                  onClick={() => router.push("/dashboard")}
                  className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                >
                  Admin Panel
                </button>
              )}
            </div>

            <div className="flex-1 relative">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="ค้นหาสินค้าในร้านค้า..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {suggestions.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
                  {suggestions.map((item) => (
                    <button
                      key={item}
                      onClick={() => setSearch(item)}
                      className="w-full flex items-center justify-between px-4 py-3 text-left text-sm hover:bg-slate-50"
                    >
                      <span>{item}</span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => router.push("/cart")}
                  className="relative rounded-xl p-2.5 text-slate-600 hover:bg-slate-100"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {cartItems.length > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-5 h-5 rounded-full bg-blue-600 px-1 text-xs font-bold text-white flex items-center justify-center">
                      {cartItems.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => router.push("/notifications")}
                  className="rounded-xl p-2.5 text-slate-600 hover:bg-slate-100"
                >
                  <Bell className="w-5 h-5" />
                </button>
                {user.role.role_name === "Admin" && (
                  <button
                    onClick={() => router.push("/dashboard")}
                    className="hidden sm:flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    <User className="w-4 h-4" />
                    Admin
                  </button>
                )}
                <button
                  onClick={() => {
                    logout();
                    router.push("/");
                  }}
                  className="rounded-xl p-2.5 text-red-600 hover:bg-red-50"
                  title="ออกจากระบบ"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => router.push("/login")}
                  className="hidden sm:flex items-center gap-2 rounded-xl border border-blue-600 bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <User className="w-4 h-4" />
                  ลงชื่อเข้าใช้
                </button>
                <button className="rounded-xl p-2.5 text-slate-600 hover:bg-slate-100">
                  <Bell className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-3 text-sm text-slate-600">
            <span className="font-semibold text-blue-600">ร้านค้า</span>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            <span>หน้าแรก</span>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-blue-500 p-6 sm:p-10 text-white overflow-hidden relative">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium mb-4">
              <Sparkles className="w-4 h-4" />
              สินค้าใหม่พร้อมส่งทุกวัน
            </div>
            <h1 className="text-3xl sm:text-5xl font-black leading-tight">ร้านค้าออนไลน์ Warehouse For You</h1>
            <p className="mt-4 text-blue-50 text-base sm:text-lg">
              เลือกสินค้าคุณภาพ ราคาพิเศษ ส่งฟรีหลายรายการ พร้อมระบบจัดการหลังบ้านครบวงจร
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button 
                onClick={() => {
                  if (!user) {
                    router.push("/login?redirect=/");
                  } else {
                    const productSection = document.getElementById("products-section");
                    productSection?.scrollIntoView({ behavior: "smooth" });
                  }
                }}
                className="rounded-xl bg-white px-5 py-3 text-blue-700 font-bold hover:bg-blue-50"
              >
                เลือกซื้อเลย
              </button>
              <button 
                onClick={() => {
                  const featuredSection = document.getElementById("featured-section");
                  featuredSection?.scrollIntoView({ behavior: "smooth" });
                }}
                className="rounded-xl border border-white/40 px-5 py-3 text-white font-bold hover:bg-white/10"
              >
                ดูสินค้าแนะนำ
              </button>
            </div>
          </div>
          <div className="absolute right-0 bottom-0 opacity-20">
            <Package className="w-64 h-64" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-slate-900">หมวดหมู่ยอดนิยม</h2>
          <button className="text-sm font-semibold text-blue-600 hover:text-blue-700">ดูทั้งหมด</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-2xl border p-4 text-left transition ${
                selectedCategory === category
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-slate-200 bg-white text-slate-700 hover:border-blue-200"
              }`}
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Flame className="w-5 h-5" />
              </div>
              <p className="font-semibold">{category}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-slate-900">แบรนด์ / ซัพพลายเออร์</h2>
          <button className="text-sm font-semibold text-blue-600 hover:text-blue-700">ดูทั้งหมด</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {brands.map((brand) => (
            <div key={brand.id} className="rounded-2xl border border-slate-200 bg-white p-4 text-center hover:shadow-md transition">
              <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-blue-600 font-black">
                {brand.supplier_name.charAt(0)}
              </div>
              <p className="text-sm font-semibold text-slate-800 truncate">{brand.supplier_name}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="featured-section" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6">
        {products.some(p => p.isFeatured) && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-orange-500" />
              <h2 className="text-xl font-black text-slate-900">สินค้าแนะนำพิเศษ</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {products.filter(p => p.isFeatured).map((product) => (
                <div key={`featured-${product.id}`} className="group rounded-2xl border-2 border-orange-200 bg-orange-50 overflow-hidden hover:shadow-lg transition">
                  <button onClick={() => router.push(`/store/products/${product.id}`)} className="relative aspect-square bg-white w-full text-left">
                    {product.image ? (
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <Package className="w-16 h-16" />
                      </div>
                    )}
                    <div className="absolute top-2 left-2 rounded bg-orange-500 px-2 py-1 text-xs font-bold text-white flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> แนะนำ
                    </div>
                  </button>

                  <div className="p-3">
                    <h3 className="line-clamp-2 min-h-10 text-sm font-medium text-slate-900">{product.name}</h3>
                    <div className="mt-3 flex items-end gap-2">
                      <span className="text-lg font-black text-orange-600">฿{product.price.toLocaleString()}</span>
                      {product.discount > 0 && (
                        <span className="mb-1 text-xs text-slate-400 line-through">฿{product.originalPrice.toLocaleString()}</span>
                      )}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          if (!user) {
                            router.push(`/login?redirect=/store/products/${product.id}`);
                          } else {
                            router.push(`/store/products/${product.id}`);
                          }
                        }}
                        className="w-full rounded-xl bg-orange-500 px-3 py-2 text-xs font-bold text-white hover:bg-orange-600"
                      >
                        เลือกซื้อเลย
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section id="products-section" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6 mb-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-900">สินค้าทั้งหมด</h2>
              <p className="text-sm text-slate-500 mt-1">พบสินค้า {products.length} รายการ</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, index) => (
              <div key={index} className="h-72 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Package className="mx-auto w-12 h-12 text-slate-300" />
            <h3 className="mt-3 text-lg font-bold text-slate-900">ไม่พบสินค้า</h3>
            <p className="text-slate-500 mt-1">ลองเปลี่ยนคำค้นหาหรือหมวดหมู่</p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {products.map((product) => (
              <div key={product.id} className="group rounded-2xl border border-slate-200 bg-white overflow-hidden hover:shadow-lg transition">
                <button onClick={() => router.push(`/store/products/${product.id}`)} className="relative aspect-square bg-slate-100 w-full text-left">
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <Package className="w-16 h-16" />
                    </div>
                  )}

                  {product.discount > 0 && (
                    <div className="absolute top-2 left-2 rounded bg-orange-500 px-2 py-1 text-xs font-bold text-white">
                      -{product.discount}%
                    </div>
                  )}
                </button>

                <div className="p-3">
                  <h3 className="line-clamp-2 min-h-10 text-sm font-medium text-slate-900">{product.name}</h3>

                  <div className="mt-3 flex items-end gap-2">
                    <span className="text-lg font-black text-blue-600">฿{product.price.toLocaleString()}</span>
                    {product.discount > 0 && (
                      <span className="mb-1 text-xs text-slate-400 line-through">฿{product.originalPrice.toLocaleString()}</span>
                    )}
                  </div>

                  <div className="mt-2 flex items-center gap-1 text-xs text-slate-600">
                    <Star className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />
                    <span className="font-semibold text-slate-800">{product.rating}</span>
                    <span>ขายแล้ว {product.soldCount.toLocaleString()}</span>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    {product.freeShipping && (
                      <span className="rounded bg-blue-50 px-2 py-1 text-[11px] font-bold text-blue-700 border border-blue-100">ส่งฟรี</span>
                    )}
                    <span className="rounded bg-slate-100 px-2 py-1 text-[11px] text-slate-600">{product.unit}</span>
                    <span className="rounded bg-slate-100 px-2 py-1 text-[11px] text-slate-600">สต็อก {product.stock}</span>
                  </div>

                   <div className="mt-3 flex items-center justify-between gap-2">
                     <span className="truncate text-xs text-slate-500">{product.supplier?.name || "Warehouse"}</span>
                     <button
                       onClick={() => {
                         if (!user) {
                           router.push(`/login?redirect=/store/products/${product.id}`);
                         } else {
                           addToCart(product);
                         }
                       }}
                       className="rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                       disabled={product.stock <= 0}
                     >
                       {isAdding === product.id ? "ใส่แล้ว" : "ใส่ตะกร้า"}
                     </button>
                   </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 text-sm text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 Warehouse For You Store</p>
          <div className="flex items-center gap-4">
            <button className="hover:text-slate-900">เกี่ยวกับเรา</button>
            <button className="hover:text-slate-900">ติดต่อ</button>
            {!user && (
              <button onClick={() => router.push("/login")} className="font-semibold text-blue-600 hover:text-blue-700">
                ลงชื่อเข้าใช้ Admin
              </button>
            )}
          </div>
        </div>
      </footer>
    </main>
  );
}
