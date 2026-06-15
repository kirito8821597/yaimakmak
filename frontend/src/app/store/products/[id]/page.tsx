"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import CustomerNavbar from "@/components/CustomerNavbar";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import {
  Star,
  Truck,
  ShieldCheck,
  Package,
  ChevronRight,
  ShoppingCart,
  CreditCard,
  Heart,
  Tag,
  Minus,
  Plus,
  Sparkles,
} from "lucide-react";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const { addItem } = useCartStore();
  
  const [product, setProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [variant, setVariant] = useState("default");
  const [selectedImage, setSelectedImage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  
  const [isFollowing, setIsFollowing] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    api.get(`/storefront/products/${params.id}`)
      .then((response) => {
        setProduct(response.data);
        setSelectedImage(response.data.images?.[0] || response.data.image || "");
      })
      .catch((error) => console.error(error))
      .finally(() => setIsLoading(false));
  }, [params.id]);

  useEffect(() => {
    if (!isLoading && user && product?.supplier?.id) {
      api.get(`/suppliers/${product.supplier.id}/follow-status`)
        .then((res) => setIsFollowing(res.data.isFollowing))
        .catch(() => {});
    }
  }, [isLoading, user, product]);

  useEffect(() => {
    if (product?.id) {
      api.get(`/reviews/product/${product.id}`)
        .then((res) => {
          setReviews(res.data.reviews);
          setAvgRating(res.data.averageRating);
        })
        .catch(() => {});
    }
  }, [product]);

  const submitReview = async () => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/store/products/${params.id}`)}`);
      return;
    }
    if (!reviewComment.trim()) {
      alert("กรุณากรอกความคิดเห็น");
      return;
    }
    setIsSubmittingReview(true);
    try {
      await api.post("/reviews", {
        product_id: product.id,
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviewComment("");
      setReviewRating(5);
      const res = await api.get(`/reviews/product/${product.id}`);
      setReviews(res.data.reviews);
      setAvgRating(res.data.averageRating);
      alert("รีวิวสำเร็จ!");
    } catch (error: any) {
      if (error.response?.status === 409) {
        alert("คุณได้รีวิวสินค้านี้ไปแล้ว");
      } else {
        alert("เกิดข้อผิดพลาดในการส่งรีวิว");
      }
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const addToCart = () => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/store/products/${params.id}`)}`);
      return;
    }
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: selectedImage,
      unit: product.unit,
    }, quantity);
    router.push("/cart");
  };

  const buyNow = () => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/store/products/${params.id}`)}`);
      return;
    }
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: selectedImage,
      unit: product.unit,
    }, quantity);
    router.push("/cart");
  };

  const toggleFollow = async () => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/store/products/${params.id}`)}`);
      return;
    }
    try {
      if (isFollowing) {
        await api.delete(`/suppliers/${product.supplier.id}/follow`);
        setIsFollowing(false);
      } else {
        await api.post(`/suppliers/${product.supplier.id}/follow`);
        setIsFollowing(true);
      }
    } catch (error) {
      console.error("Failed to toggle follow", error);
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-500">ไม่พบสินค้า</div>
      </main>
    );
  }

  const specificationRows: { key: string; value: string }[] = product.specifications
    ? product.specifications.split(/\n|;/).map((line: string) => line.trim()).filter(Boolean).map((line: string) => {
        const [key, ...rest] = line.split(":");
        return { key: key.trim(), value: rest.join(":").trim() };
      })
    : [];

  const featureList: string[] = product.features?.split(/\n/).map((item: string) => item.trim()).filter(Boolean) || [];
  const displayImages = (product.images?.length ? product.images : [product.image].filter(Boolean)).slice(0, 4);

  return (
    <main className="min-h-screen bg-slate-50">
      <CustomerNavbar />
      <div className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 text-sm text-slate-500 flex items-center gap-2">
          <button onClick={() => router.push("/")} className="hover:text-blue-600">หน้าแรก</button>
          <ChevronRight className="w-4 h-4" />
          <span>{product.category || "หมวดหมู่"}</span>
          <ChevronRight className="w-4 h-4" />
          <span className="text-slate-900">{product.name}</span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-square rounded-2xl border border-slate-200 bg-slate-100 flex items-center justify-center overflow-hidden relative">
              {selectedImage ? (
                <img src={selectedImage} alt={product.name} className="w-full h-full object-cover transition-opacity duration-300" />
              ) : (
                <Package className="w-24 h-24 text-slate-300" />
              )}
            </div>

            {displayImages.length > 1 && (
              <div className="flex lg:grid lg:grid-cols-4 gap-3 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] snap-x">
                {displayImages.map((image: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(image)}
                    className={`flex-shrink-0 w-20 lg:w-auto aspect-square rounded-xl border-2 overflow-hidden transition-all duration-200 snap-center ${
                      selectedImage === image 
                        ? "border-blue-600 ring-2 ring-blue-100 opacity-100" 
                        : "border-slate-200 opacity-70 hover:opacity-100 hover:border-slate-300"
                    }`}
                  >
                    {image ? (
                      <img src={image} alt={`${product.name} thumbnail ${index + 1}`} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-100">
                        <Package className="w-8 h-8 text-slate-300" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}

            {product.videoUrl && (
              <video controls className="w-full rounded-2xl border border-slate-200 bg-black aspect-video">
                <source src={product.videoUrl} />
              </video>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <span>ร้าน Warehouse Official</span>
                <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                <span>ตอบกลับเร็ว</span>
              </div>
              <h1 className="mt-3 text-2xl font-bold text-slate-900 leading-snug">{product.name}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                {product.brand && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">แบรนด์: {product.brand}</span>}
                <span>SKU: {product.sku || "-"}</span>
                <span>หมวดหมู่: {product.category || "อื่นๆ"}</span>
              </div>
              <div className="mt-3 flex items-center gap-3 text-sm">
                <span className="flex items-center gap-1 text-orange-500">
                  <Star className="w-4 h-4 fill-orange-500" />
                  <b className="text-slate-900">{product.rating}</b>
                </span>
                <span className="text-slate-400">|</span>
                <span>ขายแล้ว {product.soldCount.toLocaleString()}</span>
                <span className="text-slate-400">|</span>
                <span>สต็อก {product.stock}</span>
              </div>

              <div className="mt-5">
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-black text-orange-600">฿{product.price.toLocaleString()}</span>
                  {product.discount > 0 && <span className="text-sm text-slate-400 line-through mb-1">฿{product.originalPrice.toLocaleString()}</span>}
                </div>
                {product.discount > 0 && <span className="inline-block mt-2 rounded bg-orange-500 px-2 py-1 text-xs font-bold text-white">-{product.discount}%</span>}
              </div>

              <div className="mt-5 space-y-3">
                <div>
                  <p className="text-sm text-slate-500 mb-2">รุ่น / สี</p>
                  <button
                    onClick={() => setVariant("default")}
                    className={`rounded-xl border px-4 py-2 text-sm ${variant === "default" ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200"}`}
                  >
                    รุ่นมาตรฐาน
                  </button>
                </div>

                <div>
                  <p className="text-sm text-slate-500 mb-2">จำนวน</p>
                  <div className="flex items-center border border-slate-200 rounded-xl w-max">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2 hover:bg-slate-50"><Minus className="w-4 h-4" /></button>
                    <span className="w-12 text-center font-semibold">{quantity}</span>
                    <button onClick={() => setQuantity(Math.min(product.stock || 99, quantity + 1))} className="px-3 py-2 hover:bg-slate-50"><Plus className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button onClick={addToCart} className="rounded-xl border border-blue-600 bg-blue-600 text-white py-3 font-bold hover:bg-blue-700 flex items-center justify-center gap-2">
                  <ShoppingCart className="w-4 h-4" />
                  ใส่ตะกร้า
                </button>
                <button onClick={buyNow} className="rounded-xl bg-orange-500 text-white py-3 font-bold hover:bg-orange-600 flex items-center justify-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  ซื้อทันที
                </button>
              </div>

              <div className="mt-5 space-y-2 text-sm text-slate-600">
                <div className="flex items-center gap-2"><Truck className="w-4 h-4 text-blue-600" /> ส่งฟรี</div>
                <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-blue-600" /> รับประกันสินค้า</div>
                <div className="flex items-center gap-2"><Heart className="w-4 h-4 text-blue-600" /> บันทึกสินค้าได้</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-black">W</div>
                <div>
                  <h2 className="font-bold text-slate-900">Warehouse Official</h2>
                  <p className="text-sm text-slate-500">ผู้จัดจำหน่าย: {product.supplier?.name}</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">ติดตาม</p>
                  <p className="font-bold text-slate-900">98%</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">เข้าร่วม</p>
                  <p className="font-bold text-slate-900">2026</p>
                </div>
              </div>
              <button 
                onClick={toggleFollow}
                className={`mt-4 w-full rounded-xl py-2 font-semibold transition-colors ${
                  isFollowing 
                    ? "bg-slate-200 text-slate-700 hover:bg-slate-300" 
                    : "border border-blue-600 text-blue-600 hover:bg-blue-50"
                }`}
              >
                {isFollowing ? "✓ ติดตามอยู่" : "ติดตามร้าน"}
              </button>
              <button 
                onClick={() => alert("🛒 กำลังเชื่อมต่อแชทกับร้าน Warehouse Official...\n\n(ในระบบจริง ปุ่มนี้จะลิงก์ไปยัง Line OA, Messenger หรือระบบแชทในแอปของร้าน)")}
                className="mt-2 w-full rounded-xl bg-slate-100 text-slate-700 py-2 font-semibold hover:bg-slate-200 transition-colors"
              >
                แชท
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-600" />
                รายละเอียดสินค้า
              </h2>
              <div className="text-slate-700 leading-7 whitespace-pre-line">
                {product.description || "ยังไม่มีการระบุรายละเอียดสินค้า"}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-orange-500" />
                จุดเด่นสินค้า
              </h2>
              {featureList.length ? (
                <ul className="list-disc pl-5 space-y-2 text-slate-700">
                  {featureList.map((item, index) => <li key={index}>{item}</li>)}
                </ul>
              ) : <p className="text-slate-500">ยังไม่ระบุจุดเด่นสินค้า</p>}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Tag className="w-5 h-5 text-slate-600" />
                ข้อมูลจำเพาะ
              </h2>
              {specificationRows.length ? (
                <div className="rounded-xl border border-slate-200 overflow-hidden">
                  {specificationRows.map((row, index) => (
                    <div key={index} className={`grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 ${index !== specificationRows.length - 1 ? 'border-b border-slate-100' : ''}`}>
                      <div className="font-semibold text-slate-700">{row.key}</div>
                      <div className="sm:col-span-2 text-slate-600">{row.value}</div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-slate-500">ยังไม่ระบุสเปคสินค้า</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-green-600" />
                  การรับประกัน
                </h2>
                <p className="text-slate-700 whitespace-pre-line">{product.warranty || "ไม่ระบุ"}</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Package className="w-5 h-5 text-purple-600" />
                  อุปกรณ์ภายในกล่อง
                </h2>
                <p className="text-slate-700 whitespace-pre-line">{product.packageContents || "ไม่ระบุ"}</p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mt-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500" />
                รีวิวจากผู้ใช้งานจริง ({reviews.length})
              </h2>
              
              {avgRating > 0 && (
                <div className="flex items-center gap-2 mb-6 bg-slate-50 p-4 rounded-xl">
                  <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
                  <div>
                    <span className="text-2xl font-black text-slate-900">{avgRating}</span>
                    <span className="text-slate-500 text-sm ml-1">/ 5.0 จาก {reviews.length} รีวิว</span>
                  </div>
                </div>
              )}

              {user && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                  <h3 className="font-bold text-blue-900 mb-3">เขียนรีวิวของคุณ</h3>
                  <div className="mb-3">
                    <label className="text-sm text-blue-800 mb-1 block">คะแนน</label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setReviewRating(star)}
                          className={`p-1 ${reviewRating >= star ? 'text-yellow-500' : 'text-slate-300'}`}
                        >
                          <Star className="w-6 h-6 fill-current" />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="แบ่งปันประสบการณ์การใช้งานของคุณ..."
                    className="w-full p-3 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm mb-3 resize-none"
                    rows={3}
                  />
                  <button
                    onClick={submitReview}
                    disabled={isSubmittingReview}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    {isSubmittingReview ? "กำลังส่ง..." : "ส่งรีวิว"}
                  </button>
                </div>
              )}

              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-center text-slate-500 py-4">ยังไม่มีรีวิวสำหรับสินค้านี้ เป็นคนแรกสิ!</p>
                ) : (
                  reviews.map((review, idx) => (
                    <div key={idx} className="border-b border-slate-100 pb-4 last:border-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                            {review.user?.username?.[0]?.toUpperCase() || 'U'}
                          </div>
                          <span className="font-semibold text-sm text-slate-900">{review.user?.username || 'ผู้ใช้งาน'}</span>
                        </div>
                        <span className="text-xs text-slate-400">
                          {new Date(review.createdAt).toLocaleDateString('th-TH')}
                        </span>
                      </div>
                      <div className="flex gap-0.5 mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-200'}`}
                          />
                        ))}
                      </div>
                      <p className="text-slate-700 text-sm whitespace-pre-line">{review.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Tag className="w-5 h-5 text-red-500" />
                คูปอง
              </h2>
              <div className="space-y-3">
                <div className="rounded-xl border border-dashed border-blue-300 bg-blue-50 p-4">
                  <div className="flex items-center gap-2 text-blue-700 font-bold"><Tag className="w-4 h-4" /> ส่งฟรี</div>
                  <p className="text-sm text-blue-600 mt-1">ใช้ได้เลยสำหรับคำสั่งซื้อทั้งหมด</p>
                </div>
                {product.discount > 0 && (
                  <div className="rounded-xl border border-dashed border-orange-300 bg-orange-50 p-4">
                    <div className="flex items-center gap-2 text-orange-700 font-bold"><Tag className="w-4 h-4" /> ลด {product.discount}%</div>
                    <p className="text-sm text-orange-600 mt-1">ส่วนลดพิเศษจากหน้าสินค้า</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
