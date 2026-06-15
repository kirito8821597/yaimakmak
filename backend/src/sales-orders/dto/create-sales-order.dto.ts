import {
  IsNotEmpty,
  IsInt,
  IsArray,
  ValidateNested,
  Min,
  IsOptional,
  IsString,
  IsIn,
} from 'class-validator'
import { Type } from 'class-transformer'

export class CreateOrderDetailDto {
  @IsNotEmpty()
  @IsInt()
  product_id: number

  @IsNotEmpty()
  @IsInt()
  @Min(1)
  qty: number
}

export class CreateSalesOrderDto {
  @IsNotEmpty()
  @IsInt()
  customer_id: number

  @IsNotEmpty()
  @IsInt()
  user_id: number

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderDetailDto)
  orderDetails: CreateOrderDetailDto[]

  @IsOptional()
  @IsString()
  @IsIn(['pending', 'paid', 'shipping', 'delivered', 'cancelled'])
  status?: string
}