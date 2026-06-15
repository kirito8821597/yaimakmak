export class Inventory {
  id: number
  product_id: number
  quantity: number
  location: string
  createdAt: Date
  updatedAt: Date
  
  // Relations
  product?: any
}