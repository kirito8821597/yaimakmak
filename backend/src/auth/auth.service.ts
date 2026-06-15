import { Injectable, UnauthorizedException, NotFoundException, ConflictException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { PrismaService } from '../prisma/prisma.service'
import * as bcrypt from 'bcrypt'

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    const user = await this.prisma.users.findUnique({
      where: { username },
      include: { role: true },
    })

    if (!user) {
      throw new NotFoundException('User not found')
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials')
    }

    const { password: _password, ...result } = user
    return result
  }

  async createPassword(username: string, password: string): Promise<any> {
    const existingUser = await this.prisma.users.findUnique({
      where: { username },
    })

    if (!existingUser) {
      throw new NotFoundException('User not found')
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await this.prisma.users.update({
      where: { username },
      data: { password: hashedPassword },
      include: { role: true },
    })

    const { password: _password, ...result } = user
    return result
  }

  async register(username: string, password: string, roleName = 'User'): Promise<any> {
    const existingUser = await this.prisma.users.findUnique({
      where: { username },
    })

    if (existingUser) {
      throw new ConflictException('Username already exists')
    }

    const role = await this.prisma.roles.findFirst({
      where: { role_name: roleName },
    })

    if (!role) {
      throw new NotFoundException('Role not found')
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await this.prisma.users.create({
      data: {
        username,
        password: hashedPassword,
        role_id: role.id,
      },
      include: { role: true },
    })

    const { password: _password, ...result } = user

    const payload = {
      sub: result.id,
      username: result.username,
      role: result.role.role_name,
    }
    const refreshTokenPayload = {
      sub: result.id,
      type: 'refresh',
    }

    return {
      access_token: this.jwtService.sign(payload, { expiresIn: '1h' }),
      refresh_token: this.jwtService.sign(refreshTokenPayload, { expiresIn: '7d' }),
      user: result,
    }
  }

  async login(user: any): Promise<any> {
    const payload = {
      sub: user.id,
      username: user.username,
      role: user.role.role_name,
    }

    const refreshTokenPayload = {
      sub: user.id,
      type: 'refresh',
    }

    return {
      access_token: this.jwtService.sign(payload, { expiresIn: '1h' }),
      refresh_token: this.jwtService.sign(refreshTokenPayload, { expiresIn: '7d' }),
      user,
    }
  }

  async refreshToken(refreshToken: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(refreshToken)

      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('Invalid token type')
      }

      const user = await this.prisma.users.findUnique({
        where: { id: payload.sub },
        include: { role: true },
      })

      if (!user) {
        throw new NotFoundException('User not found')
      }

      const { password: _password, ...result } = user

      return this.login(result)
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token')
    }
  }
}