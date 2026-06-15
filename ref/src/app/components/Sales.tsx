import { useState } from "react";
import { Plus, ShoppingCart, Trash2, Calculator } from "lucide-react";

interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  unit: string;
}

interface SaleOrder {
  id: number;
  orderNo: string;
  customer: string;
  date: string;
  total: number;
  profit: number;
  status: string;
  items: number;
}

const availableProducts = [
  { id: 1, name: "เมาส์ไร้สาย Logitech MX Master 3", price: 2990, stock: 45, unit: "ชิ้น" },
  { id: 2, name: "คีย์บอร์ด Mechanical RGB", price: 3500, stock: 28, unit: "ชิ้น" },
  { id: 3, name: "หูฟัง Gaming Wireless", price: 1990, stock: 62, unit: "ชิ้น" },
  { id: 4, name: "Monitor 24\" Full HD", price: 4500, stock: 15, unit: "เครื่อง" },
  { id: 5, name: "Webcam HD 1080p", price: 1290, stock: 8, unit: "ชิ้น" },
];

const recentSales: SaleOrder[] = [
  {
    id: 1,
    orderNo: "SO-2026-001",
    customer: "บริษัท ABC จำกัด",
    date: "2026-05-28 10:30",
    total: 15890,
    profit: 4250,
    status: "สำเร็จ",
    items: 5,
  },
  {
    id: 2,
    orderNo: "SO-2026-002",
    customer: "คุณสมชาย ใจดี",
    date: "2026-05-28 11:15",
    total: 8980,
    profit: 2100,
    status: "สำเร็จ",
    items: 3,
  },
  {
    id: 3,
    orderNo: "SO-2026-003",
    customer: "ร้าน IT Shop",
    date: "2026-05-28 14:20",
    total: 25400,
    profit: 6800,
    status: "สำเร็จ",
    items: 8,
  },
];

export function Sales() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [showProductSelect, setShowProductSelect] = useState(false);

  const addToCart = (product: typeof availableProducts[0]) => {
    const existingItem = cart.find((item) => item.productId === product.id);
    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          unit: product.unit,
        },
      ]);
    }
    setShowProductSelect(false);
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      setCart(
        cart.map((item) =>
          item.productId === productId ? { ...item, quantity } : item
        )
      );
    }
  };

  const removeFromCart = (productId: number) => {
    setCart(cart.filter((item) => item.productId !== productId));
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert("กรุณาเพิ่มสินค้าในตะกร้า");
      return;
    }
    if (!selectedCustomer) {
      alert("กรุณาเลือกลูกค้า");
      return;
    }
    alert(`ทำการขายสำเร็จ!\nยอดรวม: ฿${calculateTotal().toLocaleString()}`);
    setCart([]);
    setSelectedCustomer("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2>ขายสินค้า</h2>
        <p className="text-muted-foreground mt-1">สร้างออเดอร์ขายสินค้า</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cart Section */}
        <div className="lg:col-span-2 space-y-4">
          {/* Customer Selection */}
          <div className="bg-card border border-border rounded-lg p-4">
            <label className="block mb-2">เลือกลูกค้า</label>
            <select
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
              className="w-full px-4 py-2 bg-input-background border border-border rounded-lg"
            >
              <option value="">-- เลือกลูกค้า --</option>
              <option value="1">บริษัท ABC จำกัด</option>
              <option value="2">คุณสมชาย ใจดี</option>
              <option value="3">ร้าน IT Shop</option>
              <option value="4">บริษัท XYZ Co.</option>
            </select>
          </div>

          {/* Cart Items */}
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3>รายการสินค้า</h3>
              <button
                onClick={() => setShowProductSelect(true)}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                <Plus className="w-4 h-4" />
                เพิ่มสินค้า
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>ยังไม่มีสินค้าในตะกร้า</p>
                <p className="text-sm mt-1">คลิกปุ่ม "เพิ่มสินค้า" เพื่อเริ่มต้น</p>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center gap-4 p-3 bg-muted/30 rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="text-foreground">{item.name}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        ฿{item.price.toLocaleString()} / {item.unit}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center bg-muted hover:bg-muted/80 rounded"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) =>
                          updateQuantity(item.productId, parseInt(e.target.value) || 0)
                        }
                        className="w-16 text-center px-2 py-1 bg-input-background border border-border rounded"
                      />
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center bg-muted hover:bg-muted/80 rounded"
                      >
                        +
                      </button>
                    </div>
                    <div className="text-right w-24">
                      <p className="text-foreground">
                        ฿{(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="p-2 hover:bg-destructive/10 rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Summary Section */}
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-lg p-6 sticky top-6">
            <div className="flex items-center gap-2 mb-6">
              <Calculator className="w-5 h-5 text-primary" />
              <h3>สรุปการขาย</h3>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between text-muted-foreground">
                <span>จำนวนรายการ:</span>
                <span>{cart.length} รายการ</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>จำนวนสินค้า:</span>
                <span>
                  {cart.reduce((sum, item) => sum + item.quantity, 0)} ชิ้น
                </span>
              </div>
              <div className="border-t border-border pt-4">
                <div className="flex justify-between items-end mb-6">
                  <span className="text-muted-foreground">ยอดรวมทั้งสิ้น:</span>
                  <div className="text-right">
                    <p className="text-primary">
                      ฿{calculateTotal().toLocaleString()}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  ยืนยันการขาย
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Sales */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3>ประวัติการขายล่าสุด</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="px-6 py-3 text-left">เลขที่ออเดอร์</th>
                <th className="px-6 py-3 text-left">ลูกค้า</th>
                <th className="px-6 py-3 text-left">วันที่</th>
                <th className="px-6 py-3 text-center">รายการ</th>
                <th className="px-6 py-3 text-right">ยอดรวม</th>
                <th className="px-6 py-3 text-right">กำไร</th>
                <th className="px-6 py-3 text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentSales.map((sale) => (
                <tr key={sale.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <span className="font-mono text-sm">{sale.orderNo}</span>
                  </td>
                  <td className="px-6 py-4">{sale.customer}</td>
                  <td className="px-6 py-4 text-muted-foreground text-sm">
                    {sale.date}
                  </td>
                  <td className="px-6 py-4 text-center">{sale.items}</td>
                  <td className="px-6 py-4 text-right">
                    ฿{sale.total.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right text-chart-4">
                    ฿{sale.profit.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex px-3 py-1 bg-chart-4/10 text-chart-4 rounded-full text-xs">
                      {sale.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Selection Modal */}
      {showProductSelect && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg p-6 max-w-2xl w-full">
            <h3 className="mb-4">เลือกสินค้า</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {availableProducts.map((product) => (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="w-full flex items-center justify-between p-4 hover:bg-muted/50 rounded-lg transition-colors text-left"
                >
                  <div>
                    <p className="text-foreground">{product.name}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      คงเหลือ: {product.stock} {product.unit}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-primary">
                      ฿{product.price.toLocaleString()}
                    </p>
                  </div>
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowProductSelect(false)}
              className="w-full mt-4 px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 transition-colors"
            >
              ปิด
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
