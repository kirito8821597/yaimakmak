import { IsEnum, IsInt, IsNotEmpty } from 'class-validator'

export enum AdminOrderStatus {
  pending = 'pending',
  paid = 'paid',
  shipping = 'shipping',
  delivered = 'delivered',
  cancelled = 'cancelled',
}

export enum AdminUserRole {
  Admin = 'Admin',
  User = 'User',
}

export class UpdateOrderStatusDto {
  @IsNotEmpty()
  @IsEnum(AdminOrderStatus)
  status: AdminOrderStatus
}

export class UpdateUserRoleDto {
  @IsNotEmpty()
  @IsInt()
  user_id: number

  @IsNotEmpty()
  @IsEnum(AdminUserRole)
  role_name: AdminUserRole
}
