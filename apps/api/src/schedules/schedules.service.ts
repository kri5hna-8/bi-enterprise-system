import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { Prisma, ScheduleFrequency } from '@prisma/client';

@Injectable()
export class SchedulesService {
  constructor(private prisma: PrismaService) {}

  async create(createScheduleDto: any, user: any) {
    return this.prisma.scheduledReport.create({
      data: {
        ...createScheduleDto,
        organizationId: user.organizationId,
        reportId: createScheduleDto.reportId,
      },
      include: {
        report: true,
      },
    });
  }

  async findAll(organizationId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [schedules, total] = await Promise.all([
      this.prisma.scheduledReport.findMany({
        where: { organizationId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          report: {
            select: { id: true, title: true, type: true },
          },
          _count: {
            select: { history: true },
          },
        },
      }),
      this.prisma.scheduledReport.count({ where: { organizationId } }),
    ]);

    return {
      data: schedules,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const schedule = await this.prisma.scheduledReport.findUnique({
      where: { id },
      include: {
        report: true,
        history: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!schedule) {
      throw new NotFoundException('Schedule not found');
    }

    return schedule;
  }

  async update(id: string, updateScheduleDto: any) {
    await this.findOne(id);

    return this.prisma.scheduledReport.update({
      where: { id },
      data: updateScheduleDto,
      include: {
        report: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.prisma.scheduledReport.delete({ where: { id } });

    return { message: 'Schedule deleted successfully' };
  }

  async toggleActive(id: string) {
    const schedule = await this.findOne(id);

    return this.prisma.scheduledReport.update({
      where: { id },
      data: { isActive: !schedule.isActive },
    });
  }

  async getHistory(scheduleId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [history, total] = await Promise.all([
      this.prisma.scheduleHistory.findMany({
        where: { scheduledReportId: scheduleId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.scheduleHistory.count({ where: { scheduledReportId: scheduleId } }),
    ]);

    return {
      data: history,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getUpcomingSchedules(organizationId: string) {
    return this.prisma.scheduledReport.findMany({
      where: {
        organizationId,
        isActive: true,
        nextRunAt: { lte: new Date(Date.now() + 24 * 60 * 60 * 1000) }, // Next 24 hours
      },
      orderBy: { nextRunAt: 'asc' },
      include: {
        report: {
          select: { id: true, title: true },
        },
      },
    });
  }
}