import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { hashPassword, comparePassword } from '../common/utils/password.util';
import { Prisma } from '@prisma/client';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private auditLogsService: AuditLogsService,
  ) {}

  async create(createUserDto: any, ipAddress?: string) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const passwordHash = await hashPassword(createUserDto.password);

    const user = await this.prisma.user.create({
      data: {
        ...createUserDto,
        passwordHash,
      },
      include: {
        role: true,
        organization: true,
      },
    });

    await this.auditLogsService.create({
      event: 'users.created',
      severity: 'info',
      message: `User created: ${user.email}`,
      userId: user.id,
      ipAddress,
    });

    return this.sanitizeUser(user);
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    search?: string;
    roleId?: string;
    status?: string;
    organizationId?: string;
  }) {
    const { page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc', search, roleId, status, organizationId } = params;
    const skip = (page - 1) * limit;
    const take = limit;

    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      ...(organizationId && { organizationId }),
      ...(roleId && { roleId }),
      ...(status && { status: status as any }),
      ...(search && {
        OR: [
          { email: { contains: search, mode: 'insensitive' } },
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take,
        orderBy: { [sortBy]: sortOrder },
        include: {
          role: true,
          organization: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: users.map((u) => this.sanitizeUser(u)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPreviousPage: page > 1,
      },
    };
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id, deletedAt: null },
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
        employee: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.sanitizeUser(user);
  }

  async update(id: string, updateUserDto: any, ipAddress?: string) {
    await this.findOne(id); // Verify exists

    if (updateUserDto.password) {
      updateUserDto.passwordHash = await hashPassword(updateUserDto.password);
      delete updateUserDto.password;
    }

    const user = await this.prisma.user.update({
      where: { id },
      data: updateUserDto,
      include: {
        role: true,
        organization: true,
      },
    });

    await this.auditLogsService.create({
      event: 'users.updated',
      severity: 'info',
      message: `User updated: ${user.email}`,
      userId: user.id,
      ipAddress,
    });

    return this.sanitizeUser(user);
  }

  async remove(id: string, ipAddress?: string) {
    await this.findOne(id);

    const user = await this.prisma.user.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        email: undefined, // Will keep email unique constraint
      },
    });

    // Hard delete sessions and refresh tokens
    await this.prisma.session.deleteMany({ where: { userId: id } });
    await this.prisma.refreshToken.updateMany({
      where: { userId: id },
      data: { isUsed: true },
    });

    await this.auditLogsService.create({
      event: 'users.deleted',
      severity: 'info',
      message: `User deleted: ${user.email}`,
      userId: id,
      ipAddress,
    });

    return { message: 'User deleted successfully' };
  }

  async updateStatus(id: string, status: string, ipAddress?: string) {
    const user = await this.prisma.user.update({
      where: { id },
      data: { status: status as any },
    });

    await this.auditLogsService.create({
      event: 'users.status_changed',
      severity: 'info',
      message: `User status changed to ${status}: ${user.email}`,
      userId: id,
      ipAddress,
      metadata: { status },
    });

    return this.sanitizeUser(user);
  }

  async updateRole(id: string, roleId: string, ipAddress?: string) {
    await this.findOne(id);

    const user = await this.prisma.user.update({
      where: { id },
      data: { roleId },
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

    await this.auditLogsService.create({
      event: 'users.role_changed',
      severity: 'info',
      message: `User role changed: ${user.email}`,
      userId: id,
      ipAddress,
      metadata: { roleId },
    });

    return this.sanitizeUser(user);
  }

  async getUserByEmail(email: string) {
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
        organization: true,
      },
    });

    return user ? this.sanitizeUser(user) : null;
  }

  private sanitizeUser(user: any) {
    const { passwordHash, ...sanitized } = user;
    return sanitized;
  }
}