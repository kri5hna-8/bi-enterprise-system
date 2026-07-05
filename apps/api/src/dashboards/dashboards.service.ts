import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Injectable()
export class DashboardsService {
  constructor(
    private prisma: PrismaService,
    private auditLogsService: AuditLogsService,
  ) {}

  async create(createDashboardDto: any, user: any, ipAddress?: string) {
    const dashboard = await this.prisma.dashboard.create({
      data: {
        ...createDashboardDto,
        organizationId: user.organizationId,
      },
    });

    await this.auditLogsService.create({
      event: 'dashboards.created',
      severity: 'info',
      message: `Dashboard created: ${dashboard.name}`,
      userId: user.sub,
      ipAddress,
    });

    return dashboard;
  }

  async findAll(organizationId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const take = limit;

    const [dashboards, total] = await Promise.all([
      this.prisma.dashboard.findMany({
        where: { organizationId },
        skip,
        take,
        orderBy: { updatedAt: 'desc' },
        include: {
          widgets: {
            orderBy: { sortOrder: 'asc' },
          },
        },
      }),
      this.prisma.dashboard.count({ where: { organizationId } }),
    ]);

    return {
      data: dashboards,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const dashboard = await this.prisma.dashboard.findUnique({
      where: { id },
      include: {
        widgets: {
          orderBy: { sortOrder: 'asc' },
          include: {
            report: {
              select: { id: true, title: true, type: true },
            },
            kpi: true,
          },
        },
      },
    });

    if (!dashboard) {
      throw new NotFoundException('Dashboard not found');
    }

    return dashboard;
  }

  async getDefault(organizationId: string) {
    let dashboard = await this.prisma.dashboard.findFirst({
      where: { organizationId, isDefault: true },
      include: {
        widgets: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    if (!dashboard) {
      // Create default dashboard if not exists
      dashboard = await this.prisma.dashboard.create({
        data: {
          name: 'Executive Dashboard',
          description: 'Default executive dashboard',
          isDefault: true,
          organizationId,
          layout: [],
          widgets: {
            create: [
              { type: 'kpi', config: { label: 'Total Revenue' }, position: { x: 0, y: 0, w: 3, h: 2 }, sortOrder: 0 },
              { type: 'kpi', config: { label: 'Total Sales' }, position: { x: 3, y: 0, w: 3, h: 2 }, sortOrder: 1 },
              { type: 'kpi', config: { label: 'Active Customers' }, position: { x: 6, y: 0, w: 3, h: 2 }, sortOrder: 2 },
              { type: 'kpi', config: { label: 'Conversion Rate' }, position: { x: 9, y: 0, w: 3, h: 2 }, sortOrder: 3 },
              { type: 'chart', config: { chartType: 'line', label: 'Monthly Revenue' }, position: { x: 0, y: 2, w: 8, h: 4 }, sortOrder: 4 },
              { type: 'chart', config: { chartType: 'pie', label: 'Sales by Region' }, position: { x: 8, y: 2, w: 4, h: 4 }, sortOrder: 5 },
            ],
          },
        },
        include: {
          widgets: true,
        },
      });
    }

    return dashboard;
  }

  async update(id: string, updateDashboardDto: any, user: any, ipAddress?: string) {
    const dashboard = await this.findOne(id);

    const updatedDashboard = await this.prisma.dashboard.update({
      where: { id },
      data: updateDashboardDto,
      include: {
        widgets: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    await this.auditLogsService.create({
      event: 'dashboards.updated',
      severity: 'info',
      message: `Dashboard updated: ${updatedDashboard.name}`,
      userId: user.sub,
      ipAddress,
    });

    return updatedDashboard;
  }

  async remove(id: string, user: any, ipAddress?: string) {
    await this.findOne(id);

    await this.prisma.dashboard.delete({ where: { id } });

    await this.auditLogsService.create({
      event: 'dashboards.deleted',
      severity: 'info',
      message: `Dashboard deleted: ${id}`,
      userId: user.sub,
      ipAddress,
    });

    return { message: 'Dashboard deleted successfully' };
  }

  async addWidget(dashboardId: string, widgetDto: any, user: any) {
    const dashboard = await this.findOne(dashboardId);

    const maxOrder = await this.prisma.dashboardWidget.aggregate({
      where: { dashboardId },
      _max: { sortOrder: true },
    });

    const widget = await this.prisma.dashboardWidget.create({
      data: {
        dashboardId,
        ...widgetDto,
        sortOrder: (maxOrder._max.sortOrder || 0) + 1,
      },
      include: {
        report: {
          select: { id: true, title: true, type: true },
        },
        kpi: true,
      },
    });

    return widget;
  }

  async updateWidget(widgetId: string, widgetDto: any) {
    const widget = await this.prisma.dashboardWidget.findUnique({
      where: { id: widgetId },
    });

    if (!widget) {
      throw new NotFoundException('Widget not found');
    }

    return this.prisma.dashboardWidget.update({
      where: { id: widgetId },
      data: widgetDto,
      include: {
        report: {
          select: { id: true, title: true, type: true },
        },
        kpi: true,
      },
    });
  }

  async removeWidget(widgetId: string, user: any) {
    await this.prisma.dashboardWidget.delete({ where: { id: widgetId } });

    return { message: 'Widget removed successfully' };
  }

  async getWidget(widgetId: string) {
    const widget = await this.prisma.dashboardWidget.findUnique({
      where: { id: widgetId },
      include: {
        dashboard: true,
        report: true,
        kpi: true,
      },
    });

    if (!widget) {
      throw new NotFoundException('Widget not found');
    }

    return widget;
  }
}