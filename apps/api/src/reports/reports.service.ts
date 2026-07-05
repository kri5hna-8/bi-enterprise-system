import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { Prisma, ReportType } from '@prisma/client';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Injectable()
export class ReportsService {
  constructor(
    private prisma: PrismaService,
    private auditLogsService: AuditLogsService,
  ) {}

  async create(createReportDto: any, user: any, ipAddress?: string) {
    const report = await this.prisma.report.create({
      data: {
        ...createReportDto,
        createdById: user.sub,
        organizationId: user.organizationId,
      },
      include: {
        createdBy: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
        department: true,
      },
    });

    await this.auditLogsService.create({
      event: 'reports.created',
      severity: 'info',
      message: `Report created: ${report.title}`,
      userId: user.sub,
      ipAddress,
      metadata: { reportId: report.id, type: report.type },
    });

    return report;
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    type?: string;
    status?: string;
    search?: string;
    departmentId?: string;
    organizationId?: string;
    createdById?: string;
  }) {
    const { page = 1, limit = 20, type, status, search, departmentId, organizationId, createdById } = params;
    const skip = (page - 1) * limit;
    const take = limit;

    const where: Prisma.ReportWhereInput = {
      deletedAt: null,
      ...(organizationId && { organizationId }),
      ...(createdById && { createdById }),
      ...(type && { type: type as ReportType }),
      ...(status && { status }),
      ...(departmentId && { departmentId }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [reports, total] = await Promise.all([
      this.prisma.report.findMany({
        where,
        skip,
        take,
        orderBy: { updatedAt: 'desc' },
        include: {
          createdBy: {
            select: { id: true, email: true, firstName: true, lastName: true },
          },
          department: true,
          _count: {
            select: { bookmarks: true, exports: true },
          },
        },
      }),
      this.prisma.report.count({ where }),
    ]);

    return {
      data: reports,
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
    const report = await this.prisma.report.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
        assignedTo: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
        department: true,
        template: true,
        schedules: true,
        analytics: true,
        dashboardWidgets: true,
        bookmarks: true,
      },
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    return report;
  }

  async update(id: string, updateReportDto: any, user: any, ipAddress?: string) {
    const report = await this.findOne(id);

    if (report.createdById !== user.sub && !user.permissions.includes('reports:manage')) {
      throw new ForbiddenException('You can only update your own reports');
    }

    const updatedReport = await this.prisma.report.update({
      where: { id },
      data: {
        ...updateReportDto,
        version: { increment: 1 },
      },
      include: {
        createdBy: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
      },
    });

    await this.auditLogsService.create({
      event: 'reports.updated',
      severity: 'info',
      message: `Report updated: ${updatedReport.title}`,
      userId: user.sub,
      ipAddress,
      metadata: { reportId: id, version: updatedReport.version },
    });

    return updatedReport;
  }

  async remove(id: string, user: any, ipAddress?: string) {
    const report = await this.findOne(id);

    if (report.createdById !== user.sub && !user.permissions.includes('reports:manage')) {
      throw new ForbiddenException('You can only delete your own reports');
    }

    await this.prisma.report.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await this.auditLogsService.create({
      event: 'reports.deleted',
      severity: 'info',
      message: `Report deleted: ${report.title}`,
      userId: user.sub,
      ipAddress,
      metadata: { reportId: id },
    });

    return { message: 'Report deleted successfully' };
  }

  async clone(id: string, cloneReportDto: any, user: any, ipAddress?: string) {
    const originalReport = await this.findOne(id);

    const clonedReport = await this.prisma.report.create({
      data: {
        title: cloneReportDto.title || `${originalReport.title} (Copy)`,
        description: originalReport.description,
        type: originalReport.type,
        content: originalReport.content,
        filters: originalReport.filters,
        parameters: originalReport.parameters,
        isTemplate: false,
        isPublic: false,
        createdById: user.sub,
        organizationId: user.organizationId,
        departmentId: originalReport.departmentId,
      },
      include: {
        createdBy: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
      },
    });

    await this.auditLogsService.create({
      event: 'reports.cloned',
      severity: 'info',
      message: `Report cloned from ${originalReport.title} to ${clonedReport.title}`,
      userId: user.sub,
      ipAddress,
      metadata: { originalReportId: id, clonedReportId: clonedReport.id },
    });

    return clonedReport;
  }

  async publish(id: string, user: any, ipAddress?: string) {
    const report = await this.prisma.report.update({
      where: { id },
      data: {
        status: 'published',
        publishedAt: new Date(),
      },
    });

    await this.auditLogsService.create({
      event: 'reports.published',
      severity: 'info',
      message: `Report published: ${report.title}`,
      userId: user.sub,
      ipAddress,
    });

    return report;
  }

  async archive(id: string, user: any, ipAddress?: string) {
    const report = await this.prisma.report.update({
      where: { id },
      data: { status: 'archived' },
    });

    await this.auditLogsService.create({
      event: 'reports.archived',
      severity: 'info',
      message: `Report archived: ${report.title}`,
      userId: user.sub,
      ipAddress,
    });

    return report;
  }

  async getTemplates(organizationId: string) {
    return this.prisma.report.findMany({
      where: {
        organizationId,
        isTemplate: true,
        deletedAt: null,
      },
      include: {
        template: true,
        createdBy: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
      },
    });
  }

  async bookmark(reportId: string, userId: string) {
    const report = await this.findOne(reportId);

    const existingBookmark = await this.prisma.reportBookmark.findUnique({
      where: {
        userId_reportId: { userId, reportId },
      },
    });

    if (existingBookmark) {
      return { message: 'Report already bookmarked', bookmark: existingBookmark };
    }

    const bookmark = await this.prisma.reportBookmark.create({
      data: {
        userId,
        reportId,
      },
    });

    return { message: 'Report bookmarked', bookmark };
  }

  async removeBookmark(reportId: string, userId: string) {
    await this.prisma.reportBookmark.delete({
      where: {
        userId_reportId: { userId, reportId },
      },
    });

    return { message: 'Bookmark removed' };
  }

  async getBookmarks(userId: string, params: { page?: number; limit?: number }) {
    const { page = 1, limit = 20 } = params;
    const skip = (page - 1) * limit;

    const [bookmarks, total] = await Promise.all([
      this.prisma.reportBookmark.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          report: {
            include: {
              createdBy: {
                select: { id: true, email: true, firstName: true, lastName: true },
              },
              department: true,
            },
          },
        },
      }),
      this.prisma.reportBookmark.count({ where: { userId } }),
    ]);

    return {
      data: bookmarks.map((b) => b.report),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}