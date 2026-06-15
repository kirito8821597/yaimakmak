export class Product {
  id: number
  product_name: string
  unit_name: string
  brand_name: string | null
  category: string | null
  description: string | null
  features: string | null
  specifications: string | null
  warranty_info: string | null
  package_contents: string | null
  video_url: string | null
  price_buy: number
  price_sell: number
  supplier_id: number
  sku: string | null
  image_url: string | null
  createdAt: Date
  updatedAt: Date
  
  // Relations
  supplier?: any
  productImages?: any[]
}