"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/axios";
import { UserCheck } from "lucide-react";

export default function AdminMembersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [message, setMessage] = useState("");

  const fetchUsers = async () => {
    const response = await api.get("/admin/users");
    setUsers(response.data || []);
  };

  const updateRole = async (userId: number, roleName: "Admin" | "User") => {
    try {
      await api.patch("/admin/users/role", { user_id: userId, role_name: roleName });
      setMessage("อัพเดทสิทธิ์สมาชิกแล้ว");
      await fetchUsers();
    } catch (error: any) {
      setMessage(error.response?.data?.message || "อัพเดทสิทธิ์ไม่สำเร็จ");
    }
  };

  useEffect(() => {
    fetchUsers().catch((error) => console.error(error));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">จัดการสมาชิกและสิทธิ์</h2>
        <p className="text-slate-500 mt-1">กำหนด role ให้ User หรือ Admin ได้จากหน้านี้</p>
      </div>

      {message && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-700">
          {message}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
            <tr>
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">Username</th>
              <th className="px-6 py-4">Role ปัจจุบัน</th>
              <th className="px-6 py-4">กำหนดสิทธิ์</th>
              <th className="px-6 py-4">วันที่สร้าง</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="px-6 py-4 font-mono text-slate-600">{user.id}</td>
                <td className="px-6 py-4 font-medium text-slate-900">
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-slate-400" />
                    {user.username}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                    {user.role?.role_name || "-"}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <select
                    value={user.role?.role_name || "User"}
                    onChange={(event) => updateRole(user.id, event.target.value as "Admin" | "User")}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="User">User</option>
                    <option value="Admin">Admin</option>
                  </select>
                </td>
                <td className="px-6 py-4 text-slate-500">{new Date(user.createdAt).toLocaleString("th-TH")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
