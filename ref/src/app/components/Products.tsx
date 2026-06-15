import { useState } from "react";
import { Search, Plus, Edit, Trash2, AlertCircle } from "lucide-react";

interface Product {
  id: number;
  name: string;
  sku: string;
  supplier: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  unit: string;
}

const initialProducts: Product[] = [
  {
    id: 1,
    name: "เมาส์ไร้สาย Logitech MX Master 3",
    sku: "MOU-001",
    supplier: "Tech Supply Co.",
    category: "อุปกรณ์คอมพิวเตอร์",
    price: 2990,
    cost: 2200,
    stock: 45,
    minStock: 10,
    unit: "ชิ้น",
  },
  {
    id: 2,
    name: "คีย์บอร์ด Mechanical RGB",
    sku: "KEY-002",
    supplier: "Gaming Gear Ltd.",
    category: "อุปกรณ์คอมพิวเตอร์",
    price: 3500,
    cost: 2800,
    stock: 28,
    minStock: 10,
    unit: "ชิ้น",
  },
  {
    id: 3,
    name: "หูฟัง Gaming Wireless",
    sku: "AUD-003",
    supplier: "Sound Pro",
    category: "อุปกรณ์เสียง",
    price: 1990,
    cost: 1400,
    stock: 62,
    minStock: 15,
    unit: "ชิ้น",
  },
  {
    id: 4,
    name: "Monitor 24\" Full HD",
    sku: "MON-004",
    supplier: "Display Tech",
    category: "จอมอนิเตอร์",
    price: 4500,
    cost: 3500,
    stock: 15,
    minStock: 5,
    unit: "เครื่อง",
  },
  {
    id: 5,
    name: "Webcam HD 1080p",
    sku: "CAM-005",
    supplier: "Tech Supply Co.",
    category: "อุปกรณ์คอมพิวเตอร์",
    price: 1290,
    cost: 900,
    stock: 8,
    minStock: 10,
    unit: "ชิ้น",
  },
];

export function Products() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.supplier.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateProfit = (price: number, cost: number) => {
    return ((price - cost) / cost * 100).toFixed(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>จัดการสินค้า</h2>
          <p className="text-muted-foreground mt-1">
            รายการสินค้าทั้งหมด {products.length} รายการ
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-5 h-5" />
          เพิ่มสินค้าใหม่
        </button>
      </div>

      {/* Search */}
      <div className="bg-card border border-border rounded-lg p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <input
            type="text"
            placeholder="ค้นหาสินค้า, SKU, หรือซัพพลายเออร์..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="px-6 py-4 text-left">SKU</th>
                <th className="px-6 py-4 text-left">ชื่อสินค้า</th>
                <th className="px-6 py-4 text-left">ซัพพลายเออร์</th>
                <th className="px-6 py-4 text-left">หมวดหมู่</th>
                <th className="px-6 py-4 text-right">ราคาทุน</th>
                <th className="px-6 py-4 text-right">ราคาขาย</th>
                <th className="px-6 py-4 text-right">กำไร %</th>
                <th className="px-6 py-4 text-center">คงเหลือ</th>
                <th className="px-6 py-4 text-center">สถานะ</th>
                <th className="px-6 py-4 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredProducts.map((product) => {
                const isLowStock = product.stock <= product.minStock;
                return (
                  <tr key={product.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono text-sm">{product.sku}</span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-foreground">{product.name}</p>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {product.supplier}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {product.category}
                    </td>
                    <td className="px-6 py-4 text-right">
                      ฿{product.cost.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      ฿{product.price.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right text-chart-4">
                      {calculateProfit(product.price, product.cost)}%
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={isLowStock ? "text-destructive" : ""}>
                        {product.stock} {product.unit}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {isLowStock ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-destructive/10 text-destructive rounded-full text-xs">
                          <AlertCircle className="w-3 h-3" />
                          ใกล้หมด
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1 bg-chart-4/10 text-chart-4 rounded-full text-xs">
                          พร้อมขาย
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setEditingProduct(product)}
                          className="p-2 hover:bg-accent rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4 text-muted-foreground" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`ต้องการลบ ${product.name}?`)) {
                              setProducts(products.filter((p) => p.id !== product.id));
                            }
                          }}
                          className="p-2 hover:bg-destructive/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {(showAddModal || editingProduct) && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="mb-6">
              {editingProduct ? "แก้ไขสินค้า" : "เพิ่มสินค้าใหม่"}
            </h3>
            <form className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2">ชื่อสินค้า</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-input-background border border-border rounded-lg"
                    placeholder="ระบุชื่อสินค้า"
                  />
                </div>
                <div>
                  <label className="block mb-2">SKU</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-input-background border border-border rounded-lg"
                    placeholder="เช่น PRD-001"
                  />
                </div>
                <div>
                  <label className="block mb-2">ซัพพลายเออร์</label>
                  <select className="w-full px-4 py-2 bg-input-background border border-border rounded-lg">
                    <option>เลือกซัพพลายเออร์</option>
                    <option>Tech Supply Co.</option>
                    <option>Gaming Gear Ltd.</option>
                    <option>Sound Pro</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-2">หมวดหมู่</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-input-background border border-border rounded-lg"
                    placeholder="ระบุหมวดหมู่"
                  />
                </div>
                <div>
                  <label className="block mb-2">ราคาทุน (฿)</label>
                  <input
                    type="number"
                    className="w-full px-4 py-2 bg-input-background border border-border rounded-lg"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block mb-2">ราคาขาย (฿)</label>
                  <input
                    type="number"
                    className="w-full px-4 py-2 bg-input-background border border-border rounded-lg"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block mb-2">จำนวนคงเหลือ</label>
                  <input
                    type="number"
                    className="w-full px-4 py-2 bg-input-background border border-border rounded-lg"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block mb-2">สต็อกขั้นต่ำ</label>
                  <input
                    type="number"
                    className="w-full px-4 py-2 bg-input-background border border-border rounded-lg"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block mb-2">หน่วยนับ</label>
                  <select className="w-full px-4 py-2 bg-input-background border border-border rounded-lg">
                    <option>ชิ้น</option>
                    <option>เครื่อง</option>
                    <option>กล่อง</option>
                    <option>แพ็ค</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingProduct(null);
                  }}
                  className="flex-1 px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                  onClick={(e) => {
                    e.preventDefault();
                    setShowAddModal(false);
                    setEditingProduct(null);
                  }}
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
