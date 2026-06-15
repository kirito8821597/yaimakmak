import { useState } from "react";
import { Package, ArrowLeft } from "lucide-react";

interface LoginProps {
  onLogin: (role: string) => void;
  onBack?: () => void;
}

export function Login({ onLogin, onBack }: LoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username && password) {
      // Mock login - in real app would validate credentials
      const role = username.toLowerCase() === "admin" ? "Admin" : "User";
      onLogin(role);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-orange-100 p-4">
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-8 w-full max-w-md">
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-orange-500 mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            กลับสู่หน้าร้านค้า
          </button>
        )}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-500 text-white rounded-xl mb-4 shadow-md">
            <Package className="w-8 h-8" />
          </div>
          <h1 className="text-gray-900 text-2xl font-bold mb-2">เข้าสู่ระบบ Admin</h1>
          <p className="text-gray-500 text-sm">ระบบบริหารคลังสินค้าและขายสินค้า</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-2">ชื่อผู้ใช้</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="กรอกชื่อผู้ใช้"
              required
            />
          </div>

          <div>
            <label className="block mb-2">รหัสผ่าน</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="กรอกรหัสผ่าน"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full px-4 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors mt-6 font-medium"
          >
            เข้าสู่ระบบ
          </button>
        </form>

        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground mb-2">ทดสอบระบบ:</p>
          <div className="space-y-1 text-sm">
            <p>
              <span className="text-foreground">Admin:</span>{" "}
              <span className="font-mono text-muted-foreground">
                admin / password
              </span>
            </p>
            <p>
              <span className="text-foreground">User:</span>{" "}
              <span className="font-mono text-muted-foreground">
                user / password
              </span>
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">
            Inventory Management System © 2026
          </p>
        </div>
      </div>
    </div>
  );
}
