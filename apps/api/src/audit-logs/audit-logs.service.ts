import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class AuditLogsService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    event: string;
    severity?: string;
    message: string;
    userId?: string;
    userEmail?: string;
    ipAddress?: string;
    userAgent?: string;
    requestPath?: string;
    requestMethod?: string;
    statusCode?: number;
    duration?: number;
    metadata?: any;
    organizationId?: string;
  }) {
    return this.prisma.auditLog.create({
      data: {
        event: data.event,
        severity: data.severity || 'info',
        message: data.message,
        userId: data.userId,
        userEmail: data.userEmail,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        requestPath: data.requestPath,
        requestMethod: data.requestMethod,
        statusCode: data.statusCode,
        duration: data.duration,
        metadata: data.metadata,
        organizationId: data.organizationId,
      },
    });
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    event?: string;
    severity?: string;
    userId?: string;
    startDate?: Date;
    endDate?: Date;
    organizationId?: string;
  }) {
    const { page = 1, limit = 20, event, severity, userId, startDate, endDate, organizationId } = params;
    const skip = (page - 1) * limit;
    const take = limit;

    const where: Prisma.AuditLogWhereInput = {
      ...(organizationId && { organizationId }),
      ...(event && { event: { contains: event, mode: 'insensitive' } }),
      ...(severity && { severity }),
      ...(userId && { userId }),
      ...(startDate && endDate && {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      }),
    };

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      data: logs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    return this.prisma.auditLog.findUnique({ where: { id } });
  }

  async getEventCounts(organizationId: string, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return this.prisma.auditLog.groupBy({
      by: ['event'],
      where: {
        organizationId,
        createdAt: { gte: startDate },
      },
      _count: true,
      orderBy: { _count: { event: 'desc' } },
      take: 20,
    });
  }

  async cleanup(daysOld: number = 90) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await this.prisma.auditLog.deleteMany({
      where: {
        createdAt: { lt: cutoffDate },
      },
    });

    return { deleted: result.count };
  }
}