import { IsOptional, IsEnum } from 'class-validator'

export class UpdateSalesOrderDto {
  @IsOptional()
  @IsEnum(['pending', 'completed', 'cancelled'])
  status?: string
}