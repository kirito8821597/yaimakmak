import { IsNotEmpty, IsString, IsEmail, IsOptional } from 'class-validator'

export class CreateSupplierDto {
  @IsNotEmpty()
  @IsString()
  supplier_name: string

  @IsOptional()
  @IsString()
  contact_number?: string

  @IsOptional()
  @IsEmail()
  email?: string

  @IsOptional()
  @IsString()
  address?: string
}