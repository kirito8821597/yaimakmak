import { IsOptional, IsString, IsEnum } from 'class-validator'

export class UpdatePurchaseOrderDto {
  @IsOptional()
  @IsEnum(['pending', 'received', 'cancelled'])
  status?: string
}