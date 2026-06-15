import { Test, TestingModule } from '@nestjs/testing'
import { AuthService } from './auth.service'
import { PrismaService } from '../prisma/prisma.service'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcrypt'

describe('AuthService', () => {
  let authService: AuthService
  let prismaService: PrismaService

  const mockPrismaService = {
    users: {
      findUnique: jest.fn(),
    },
  }

  const mockJwtService = {
    sign: jest.fn(),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile()

    authService = module.get<AuthService>(AuthService)
    prismaService = module.get<PrismaService>(PrismaService)
  })

  it('should be defined', () => {
    expect(authService).toBeDefined()
  })

  it('should validate user with correct credentials', async () => {
    const hashedPassword = await bcrypt.hash('password123', 10)
    const user = {
      id: 1,
      username: 'admin',
      password: hashedPassword,
      role: { id: 1, role_name: 'Admin' },
    }

    mockPrismaService.users.findUnique.mockResolvedValue(user)
    mockJwtService.sign.mockReturnValue('token')

    const result = await authService.validateUser('admin', 'password123')

    expect(result.username).toBe('admin')
    expect(result.password).toBeUndefined()
  })

  it('should throw NotFoundException for invalid user', async () => {
    mockPrismaService.users.findUnique.mockResolvedValue(null)

    await expect(
      authService.validateUser('invalid', 'password123'),
    ).rejects.toThrow('User not found')
  })
})