import { IsNotEmpty, IsString, IsEmail, IsOptional } from 'class-validator'

export class CreateCustomerDto {
  @IsNotEmpty()
  @IsString()
  customer_name: string

  @IsOptional()
  @IsString()
  phone?: string

  @IsOptional()
  @IsEmail()
  email?: string

  @IsOptional()
  @IsString()
  address?: string
}