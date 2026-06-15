export class User {
  id: number
  username: string
  password: string
  role_id: number
  createdAt: Date
  updatedAt: Date
  
  // Relations
  role?: any
}