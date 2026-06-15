"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Package } from "lucide-react";
import { api } from "@/lib/axios";
import { useAuthStore } from "@/store/useAuthStore";

type LoginMode = "login" | "register";

export default function Login() {
  const [mode, setMode] = useState<LoginMode>("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [redirect, setRedirect] = useState("");
  const router = useRouter();
  const login = useAuthStore((state) => state.login);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const redirectParam = params.get("redirect");
    if (redirectParam?.startsWith("/")) {
      setRedirect(redirectParam);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      if (mode === "register") {
        if (password.length < 6) {
          throw new Error("รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร");
        }

        if (password !== confirmPassword) {
          throw new Error("รหัสผ่านที่ยืนยันไม่ตรงกัน");
        }

        const user = await api.post("/auth/register", {
          username,
          password,
          role_name: "User",
        }).then((response) => response.data);

        setSuccess(`สร้างบัญชี ${user.username} สำเร็จ กรุณาใช้รหัสใหม่เพื่อเข้าสู่ระบบ`);
        setMode("login");
        setPassword("");
        setConfirmPassword("");
        return;
      }

      const user = await login(username, password);
      const target = redirect && redirect.startsWith("/") ? redirect : user.role?.role_name === "Admin" ? "/dashboard" : "/";
      router.push(target);
      router.refresh();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "ดำเนินการไม่สำเร็จ กรุณาตรวจสอบข้อมูล");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-xl mb-4">
            <Package className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            {mode === "login" ? "ลงชื่อเข้าใช้ Admin" : "สมัครสมาชิก User"}
          </h1>
          <p className="text-slate-500">
            {mode === "login" ? "เข้าสู่ระบบเพื่อใช้งานหลังบ้าน" : "สร้างบัญชี User สำหรับดูหน้าร้านค้าและสั่งซื้อสินค้า"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.push("/")}
          className="mb-4 w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors font-medium"
        >
          กลับสู่หน้าร้านค้า
        </button>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อผู้ใช้</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="กรอกชื่อผู้ใช้"
              required
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">รหัสผ่าน</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="กรอกรหัสผ่าน"
                minLength={6}
                required
              />
            </div>
          )}

          {mode === "register" && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ยืนยันรหัสผ่านใหม่</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="กรอกยืนยันรหัสผ่านใหม่"
                minLength={6}
                required
              />
            </div>
          )}

          {mode === "login" && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">รหัสผ่าน</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="กรอกรหัสผ่าน"
                required
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-6 font-medium"
          >
            {isLoading ? "กำลังดำเนินการ..." : mode === "login" ? "ลงชื่อเข้าใช้" : "สมัครสมาชิก"}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-center">
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
              setSuccess("");
            }}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            {mode === "login" ? "ยังไม่มีบัญชี User? สมัครสมาชิก" : "มีบัญชีแล้ว? กลับสู่การลงชื่อเข้าใช้"}
          </button>
        </div>

        {mode === "login" && (
          <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-100">
            <p className="text-sm text-slate-600 mb-2 font-medium">ข้อมูลสำหรับทดสอบ:</p>
            <div className="space-y-1 text-sm font-mono text-slate-700">
              <p><span className="font-semibold text-slate-900">Admin:</span> admin <span className="text-slate-400">/</span> admin123</p>
              <p><span className="font-semibold text-slate-900">User:</span> user1 <span className="text-slate-400">/</span> user123</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
