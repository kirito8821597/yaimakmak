import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsString, MinLength } from 'class-validator'

export class CreatePasswordDto {
  @ApiProperty({ example: 'user1' })
  @IsNotEmpty()
  @IsString()
  username: string

  @ApiProperty({ example: 'user123' })
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string
}
