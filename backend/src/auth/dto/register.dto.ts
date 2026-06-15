import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsString, MinLength, IsOptional } from 'class-validator'

export class RegisterDto {
  @ApiProperty({ example: 'customer1' })
  @IsNotEmpty()
  @IsString()
  username: string

  @ApiProperty({ example: 'customer123' })
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string

  @ApiProperty({ example: 'User', required: false })
  @IsOptional()
  @IsString()
  role_name?: string
}
