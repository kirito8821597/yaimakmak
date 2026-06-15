import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsInt,
  IsOptional,
  IsArray,
  ValidateNested,
  IsDateString,
  Min,
} from 'class-validator'
import { Type } from 'class-transformer'

export class CreatePurchaseOrderItemDto {
  @IsNotEmpty()
  @IsInt()
  product_id: number

  @IsNotEmpty()
  @IsInt()
  @Min(1)
  quantity: number

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  unit_price: number
}

export class CreatePurchaseOrderDto {
  @IsNotEmpty()
  @IsInt()
  supplier_id: number

  @IsNotEmpty()
  @IsInt()
  user_id: number

  @IsOptional()
  @IsDateString()
  expected_date?: string

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePurchaseOrderItemDto)
  items: CreatePurchaseOrderItemDto[]
}