import {
  IsNotEmpty,
  IsString,
  IsInt,
  Min,
  IsOptional,
} from 'class-validator'

export class CreateInventoryDto {
  @IsNotEmpty()
  @IsInt()
  product_id: number

  @IsNotEmpty()
  @IsInt()
  @Min(0)
  quantity: number

  @IsOptional()
  @IsString()
  location?: string
}