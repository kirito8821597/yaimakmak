import { ApiProperty } from '@nestjs/swagger'
import { IsArray, IsEmail, IsInt, IsNotEmpty, IsString, Min, ValidateNested } from 'class-validator'
import { Type } from 'class-transformer'

export class CreateOrderDetailDto {
  @ApiProperty()
  @IsInt()
  @IsNotEmpty()
  product_id: number

  @ApiProperty()
  @IsInt()
  @Min(1)
  qty: number
}

export class StorefrontOrderDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  customerName: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  phone: string

  @ApiProperty({ required: false })
  @IsString()
  @IsEmail()
  email?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  address: string

  @ApiProperty({ type: [CreateOrderDetailDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderDetailDto)
  orderDetails: CreateOrderDetailDto[]
}
