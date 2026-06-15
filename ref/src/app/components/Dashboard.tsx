import { Package, ShoppingCart, Users, TrendingUp, AlertCircle } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const statsData = [
  {
    label: "ยอดขายวันนี้",
    value: "฿45,280",
    change: "+12.5%",
    icon: ShoppingCart,
    color: "text-chart-1",
    bgColor: "bg-chart-1/10",
  },
  {
    label: "สินค้าคงเหลือ",
    value: "1,248",
    change: "-3.2%",
    icon: Package,
    color: "text-chart-2",
    bgColor: "bg-chart-2/10",
  },
  {
    label: "ลูกค้าทั้งหมด",
    value: "342",
    change: "+8.1%",
    icon: Users,
    color: "text-chart-3",
    bgColor: "bg-chart-3/10",
  },
  {
    label: "กำไรสุทธิ",
    value: "฿12,450",
    change: "+15.3%",
    icon: TrendingUp,
    color: "text-chart-4",
    bgColor: "bg-chart-4/10",
  },
];

const salesData = [
  { name: "จ", sales: 4000, profit: 2400 },
  { name: "อ", sales: 3000, profit: 1398 },
  { name: "พ", sales: 2000, profit: 9800 },
  { name: "พฤ", sales: 2780, profit: 3908 },
  { name: "ศ", sales: 1890, profit: 4800 },
  { name: "ส", sales: 2390, profit: 3800 },
  { name: "อา", sales: 3490, profit: 4300 },
];

const topProducts = [
  { name: "เมาส์ไร้สาย Logitech", sold: 145, revenue: "฿14,500" },
  { name: "คีย์บอร์ด Mechanical", sold: 98, revenue: "฿29,400" },
  { name: "หูฟัง Gaming", sold: 87, revenue: "฿17,400" },
  { name: "Monitor 24 นิ้ว", sold: 56, revenue: "฿28,000" },
  { name: "Webcam HD", sold: 43, revenue: "฿8,600" },
];

const stockAlerts = [
  { product: "เมาส์ไร้สาย Logitech", stock: 5, status: "critical" },
  { product: "SSD 256GB", stock: 12, status: "warning" },
  { product: "RAM DDR4 8GB", stock: 8, status: "warning" },
];

export function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-foreground">Dashboard</h2>
        <p className="text-muted-foreground mt-1">ภาพรวมของระบบ</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsData.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <h3 className="mt-2 text-foreground">{stat.value}</h3>
                  <p
                    className={`text-sm mt-1 ${
                      stat.change.startsWith("+") ? "text-chart-4" : "text-destructive"
                    }`}
                  >
                    {stat.change}
                  </p>
                </div>
                <div className={`${stat.bgColor} ${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Chart */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="mb-4">ยอดขายรายวัน</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" stroke="var(--muted-foreground)" />
              <YAxis stroke="var(--muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="sales"
                stroke="var(--chart-1)"
                strokeWidth={2}
                name="ยอดขาย"
              />
              <Line
                type="monotone"
                dataKey="profit"
                stroke="var(--chart-4)"
                strokeWidth={2}
                name="กำไร"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top Products */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="mb-4">สินค้าขายดี Top 5</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topProducts}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" stroke="var(--muted-foreground)" hide />
              <YAxis stroke="var(--muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="sold" fill="var(--chart-2)" name="ขายได้" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stock Alerts & Top Products Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock Alerts */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="w-5 h-5 text-destructive" />
            <h3>แจ้งเตือนสินค้าใกล้หมด</h3>
          </div>
          <div className="space-y-3">
            {stockAlerts.map((alert, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
              >
                <div>
                  <p className="text-foreground">{alert.product}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    คงเหลือ: {alert.stock} ชิ้น
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs ${
                    alert.status === "critical"
                      ? "bg-destructive/10 text-destructive"
                      : "bg-chart-4/10 text-chart-4"
                  }`}
                >
                  {alert.status === "critical" ? "วิกฤต" : "เตือน"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products Table */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="mb-4">รายละเอียดสินค้าขายดี</h3>
          <div className="space-y-3">
            {topProducts.map((product, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg transition-colors"
              >
                <div className="flex-1">
                  <p className="text-foreground">{product.name}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    ขายได้: {product.sold} ชิ้น
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-chart-4">{product.revenue}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
