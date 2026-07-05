import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class KpisService {
  constructor(private prisma: PrismaService) {}

  async create(createKpiDto: any, user: any) {
    return this.prisma.kPI.create({
      data: {
        ...createKpiDto,
        organizationId: user.organizationId,
      },
      include: {
        department: true,
      },
    });
  }

  async findAll(organizationId: string, params: {
    page?: number;
    limit?: number;
    search?: string;
    departmentId?: string;
    isActive?: boolean;
  }) {
    const { page = 1, limit = 20, search, departmentId, isActive } = params;
    const skip = (page - 1) * limit;
    const take = limit;

    const where: Prisma.KPIWhereInput = {
      organizationId,
      ...(departmentId && { departmentId }),
      ...(isActive !== undefined && { isActive }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { code: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [kpis, total] = await Promise.all([
      this.prisma.kPI.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          department: true,
          _count: {
            select: { values: true, dashboardWidgets: true },
          },
        },
      }),
      this.prisma.kPI.count({ where }),
    ]);

    return {
      data: kpis,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const kpi = await this.prisma.kPI.findUnique({
      where: { id },
      include: {
        department: true,
        values: {
          orderBy: { period: 'desc' },
          take: 12,
        },
      },
    });

    if (!kpi) {
      throw new NotFoundException('KPI not found');
    }

    return kpi;
  }

  async update(id: string, updateKpiDto: any) {
    await this.findOne(id);

    return this.prisma.kPI.update({
      where: { id },
      data: updateKpiDto,
      include: {
        department: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.prisma.kPI.delete({ where: { id } });

    return { message: 'KPI deleted successfully' };
  }

  async addValue(id: string, valueDto: { value: number; period: string; periodStart: Date; periodEnd: Date }) {
    await this.findOne(id);

    return this.prisma.kPIValue.upsert({
      where: {
        kpiId_period: {
          kpiId: id,
          period: valueDto.period,
        },
      },
      update: { value: valueDto.value },
      create: {
        kpiId: id,
        ...valueDto,
      },
    });
  }

  async getValues(id: string, limit = 12) {
    await this.findOne(id);

    return this.prisma.kPIValue.findMany({
      where: { kpiId: id },
      orderBy: { period: 'desc' },
      take: limit,
    });
  }

  async getCurrentValue(id: string) {
    const latestValue = await this.prisma.kPIValue.findFirst({
      where: { kpiId: id },
      orderBy: { period: 'desc' },
    });

    return latestValue;
  }

  async getKpiStatus(id: string) {
    const kpi = await this.findOne(id);
    const currentValue = await this.getCurrentValue(id);

    if (!currentValue) {
      return { status: 'no_data', message: 'No data available' };
    }

    const { targetValue, warningThreshold, criticalThreshold, direction } = kpi;
    
    if (!targetValue) {
      return { status: 'unknown', message: 'No target set' };
    }

    const percentageOfTarget = (Number(currentValue.value) / Number(targetValue)) * 100;
    const isHigherBetter = direction !== 'lower_is_better';
    const deviation = isHigherBetter 
      ? percentageOfTarget - 100 
      : 100 - percentageOfTarget;

    let status = 'on_track';
    let message = 'KPI is on track';

    if (isHigherBetter) {
      if (percentageOfTarget >= 100) {
        status = 'achieved';
        message = 'Target achieved or exceeded';
      } else if (criticalThreshold && percentageOfTarget < Number(criticalThreshold)) {
        status = 'critical';
        message = 'Critical - below threshold';
      } else if (warningThreshold && percentageOfTarget < Number(warningThreshold)) {
        status = 'warning';
        message = 'Warning - approaching threshold';
      }
    } else {
      if (percentageOfTarget <= 100) {
        status = 'achieved';
        message = 'Target achieved';
      } else if (criticalThreshold && percentageOfTarget > Number(criticalThreshold)) {
        status = 'critical';
        message = 'Critical - exceeds threshold';
      } else if (warningThreshold && percentageOfTarget > Number(warningThreshold)) {
        status = 'warning';
        message = 'Warning - approaching threshold';
      }
    }

    return {
      kpiId: id,
      currentValue: currentValue.value,
      targetValue,
      percentageOfTarget: Math.round(percentageOfTarget * 100) / 100,
      status,
      message,
    };
  }

  async getSummary(organizationId: string) {
    const kpis = await this.prisma.kPI.findMany({
      where: { organizationId, isActive: true },
      include: {
        department: true,
        values: {
          orderBy: { period: 'desc' },
          take: 2,
        },
      },
    });

    const summary = kpis.map((kpi) => ({
      id: kpi.id,
      name: kpi.name,
      code: kpi.code,
      unit: kpi.unit,
      format: kpi.format,
      department: kpi.department?.name,
      currentValue: kpi.values[0]?.value || 0,
      previousValue: kpi.values[1]?.value || 0,
      targetValue: kpi.targetValue,
    }));

    return summary;
  }
}