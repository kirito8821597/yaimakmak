export class SalesOrder {
  id: number
  order_number: string
  order_date: Date
  customer_id: number
  user_id: number
  total_amount: number
  status: string
  createdAt: Date
  updatedAt: Date
  
  // Relations
  customer?: any
  user?: any
  orderDetails?: OrderDetail[]
}

export class OrderDetail {
  id: number
  order_id: number
  product_id: number
  qty: number
  unit_snapshot: string
  price_snapshot: number
  subtotal: number
  createdAt: Date
  updatedAt: Date
  
  // Relations
  product?: any
  order?: any
}