import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../common/prisma/prisma.service';
import { hashPassword, comparePassword } from '../common/utils/password.util';
import { v4 as uuidv4 } from 'uuid';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private auditLogsService: AuditLogsService,
  ) {}

  async register(registerDto: RegisterDto, ipAddress?: string) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Get first organization (in production, this would be created during signup)
    const organization = await this.prisma.organization.findFirst();
    if (!organization) {
      throw new BadRequestException('No organization available');
    }

    // Get default role
    const defaultRole = await this.prisma.role.findFirst({
      where: { name: registerDto.role || 'BUSINESS_ANALYST' },
    });

    if (!defaultRole) {
      throw new BadRequestException('Default role not found');
    }

    const passwordHash = await hashPassword(registerDto.password);

    const user = await this.prisma.user.create({
      data: {
        email: registerDto.email,
        passwordHash,
        firstName: registerDto.firstName,
        lastName: registerDto.lastName,
        phone: registerDto.phone,
        organizationId: organization.id,
        roleId: defaultRole.id,
      },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
        organization: true,
      },
    });

    // Log activity
    await this.auditLogsService.create({
      event: 'user.registered',
      severity: 'info',
      message: `New user registered: ${user.email}`,
      userId: user.id,
      userEmail: user.email,
      ipAddress,
      metadata: { role: defaultRole.name },
    });

    const tokens = await this.generateTokens(user);

    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }

  async login(loginDto: LoginDto, ipAddress?: string, userAgent?: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: loginDto.email },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
        organization: true,
      },
    });

    if (!user) {
      await this.auditLogsService.create({
        event: 'auth.login.failed',
        severity: 'warning',
        message: `Failed login attempt: ${loginDto.email}`,
        userEmail: loginDto.email,
        ipAddress,
        userAgent,
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Account is not active');
    }

    const isPasswordValid = await comparePassword(loginDto.password, user.passwordHash);

    if (!isPasswordValid) {
      await this.auditLogsService.create({
        event: 'auth.login.failed',
        severity: 'warning',
        message: `Failed login attempt for user: ${user.email}`,
        userId: user.id,
        userEmail: user.email,
        ipAddress,
        userAgent,
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
        lastLoginIp: ipAddress,
      },
    });

    // Create session
    const token = uuidv4();
    await this.prisma.session.create({
      data: {
        userId: user.id,
        token,
        ip: ipAddress,
        userAgent,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    await this.auditLogsService.create({
      event: 'auth.login.success',
      severity: 'info',
      message: `User logged in: ${user.email}`,
      userId: user.id,
      userEmail: user.email,
      ipAddress,
      userAgent,
    });

    const tokens = await this.generateTokens(user);

    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }

  async logout(userId: string, token: string, ipAddress?: string) {
    await this.prisma.session.deleteMany({
      where: { userId, token },
    });

    await this.auditLogsService.create({
      event: 'auth.logout',
      severity: 'info',
      message: 'User logged out',
      userId,
      ipAddress,
    });

    return { message: 'Logged out successfully' };
  }

  async logoutAll(userId: string) {
    await this.prisma.session.deleteMany({
      where: { userId },
    });

    await this.prisma.refreshToken.updateMany({
      where: { userId, isUsed: false },
      data: { isUsed: true },
    });

    return { message: 'Logged out from all devices' };
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { token: refreshTokenDto.refreshToken },
      include: {
        user: {
          include: {
            role: {
              include: {
                permissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
            organization: true,
          },
        },
      },
    });

    if (!storedToken || storedToken.isUsed || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Mark old token as used
    await this.prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { isUsed: true },
    });

    const tokens = await this.generateTokens(storedToken.user);

    return {
      user: this.sanitizeUser(storedToken.user),
      ...tokens,
    };
  }

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const isCurrentPasswordValid = await comparePassword(
      changePasswordDto.currentPassword,
      user.passwordHash,
    );

    if (!isCurrentPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    const newPasswordHash = await hashPassword(changePasswordDto.newPassword);

    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash },
    });

    // Invalidate all sessions
    await this.prisma.session.deleteMany({
      where: { userId },
    });

    await this.auditLogsService.create({
      event: 'auth.password.changed',
      severity: 'info',
      message: 'Password changed',
      userId,
    });

    return { message: 'Password changed successfully' };
  }

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });

    if (user && (await comparePassword(password, user.passwordHash))) {
      return user;
    }
    return null;
  }

  private async generateTokens(user: any) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role?.name,
      permissions: user.role?.permissions?.map(
        (rp: any) => rp.permission?.name,
      ) || [],
      organizationId: user.organizationId,
    };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = uuidv4();
    const refreshTokenExpiresIn = this.configService.get('JWT_REFRESH_EXPIRES_IN');
    const refreshExpiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000,
    );

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: refreshExpiresAt,
      },
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: refreshTokenExpiresIn,
      tokenType: 'Bearer',
    };
  }

  private sanitizeUser(user: any) {
    const { passwordHash, ...sanitizedUser } = user;
    return sanitizedUser;
  }
}