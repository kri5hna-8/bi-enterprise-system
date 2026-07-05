import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class ActivityLogsService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    action: string;
    entity: string;
    entityId?: string;
    oldData?: any;
    newData?: any;
    ipAddress?: string;
    userAgent?: string;
    userId: string;
    organizationId: string;
  }) {
    return this.prisma.activityLog.create({
      data,
    });
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    entity?: string;
    userId?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
    organizationId?: string;
  }) {
    const { page = 1, limit = 20, entity, userId, action, startDate, endDate, organizationId } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.ActivityLogWhereInput = {
      ...(organizationId && { organizationId }),
      ...(entity && { entity }),
      ...(userId && { userId }),
      ...(action && { action }),
      ...(startDate && endDate && {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      }),
    };

    const [logs, total] = await Promise.all([
      this.prisma.activityLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, email: true, firstName: true, lastName: true },
          },
        },
      }),
      this.prisma.activityLog.count({ where }),
    ]);

    return {
      data: logs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  }

  async getRecentActivity(organizationId: string, limit = 20) {
    return this.prisma.activityLog.findMany({
      where: { organizationId },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
      },
    });
  }
}