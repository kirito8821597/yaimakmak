import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsInt,
  IsOptional,
  Min,
  IsArray,
  IsBoolean,
} from 'class-validator'

export class CreateProductDto {
  @IsNotEmpty()
  @IsString()
  product_name: string

  @IsOptional()
  @IsString()
  brand_name?: string

  @IsOptional()
  @IsString()
  category?: string

  @IsOptional()
  @IsString()
  description?: string

  @IsOptional()
  @IsString()
  features?: string

  @IsOptional()
  @IsString()
  specifications?: string

  @IsOptional()
  @IsString()
  warranty_info?: string

  @IsOptional()
  @IsString()
  package_contents?: string

  @IsOptional()
  @IsString()
  video_url?: string

  @IsNotEmpty()
  @IsString()
  unit_name: string

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  price_buy: number

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  price_sell: number

  @IsOptional()
  @IsBoolean()
  is_featured?: boolean

  @IsNotEmpty()
  @IsInt()
  supplier_id: number

  @IsOptional()
  @IsString()
  sku?: string

  @IsOptional()
  @IsString()
  image_url?: string

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  product_images?: string[]
}