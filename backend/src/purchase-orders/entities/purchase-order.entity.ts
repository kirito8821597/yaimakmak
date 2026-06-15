export class PurchaseOrder {
  id: number
  po_number: string
  supplier_id: number
  user_id: number
  order_date: Date
  expected_date: Date | null
  total_amount: number
  status: string
  createdAt: Date
  updatedAt: Date
  
  // Relations
  supplier?: any
  user?: any
  items?: PurchaseOrderItem[]
}

export class PurchaseOrderItem {
  id: number
  po_id: number
  product_id: number
  quantity: number
  unit_price: number
  subtotal: number
  createdAt: Date
  updatedAt: Date
  
  // Relations
  product?: any
  purchaseOrder?: any
}