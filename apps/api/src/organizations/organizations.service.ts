import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class OrganizationsService {
  constructor(private prisma: PrismaService) {}

  async findAll(page = 1, limit = 20, search?: string) {
    const skip = (page - 1) * limit;

    const where: Prisma.OrganizationWhereInput = {
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { domain: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [organizations, total] = await Promise.all([
      this.prisma.organization.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        include: {
          _count: {
            select: {
              users: true,
              departments: true,
              reports: true,
            },
          },
        },
      }),
      this.prisma.organization.count({ where }),
    ]);

    return {
      data: organizations,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
      include: {
        departments: true,
        users: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: {
            users: true,
            departments: true,
            reports: true,
            dashboards: true,
            kpis: true,
          },
        },
      },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return organization;
  }

  async update(id: string, updateOrganizationDto: any) {
    await this.findOne(id);

    return this.prisma.organization.update({
      where: { id },
      data: updateOrganizationDto,
    });
  }

  async getStats(id: string) {
    const organization = await this.findOne(id);

    const [userCount, reportCount, dashboardCount, kpiCount, departmentCount] = await Promise.all([
      this.prisma.user.count({ where: { organizationId: id } }),
      this.prisma.report.count({ where: { organizationId: id, deletedAt: null } }),
      this.prisma.dashboard.count({ where: { organizationId: id } }),
      this.prisma.kPI.count({ where: { organizationId: id } }),
      this.prisma.department.count({ where: { organizationId: id } }),
    ]);

    return {
      users: userCount,
      reports: reportCount,
      dashboards: dashboardCount,
      kpis: kpiCount,
      departments: departmentCount,
    };
  }
}