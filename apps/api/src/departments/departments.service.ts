import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class DepartmentsService {
  constructor(private prisma: PrismaService) {}

  async create(createDepartmentDto: any, user: any) {
    return this.prisma.department.create({
      data: {
        ...createDepartmentDto,
        organizationId: user.organizationId,
      },
      include: {
        parent: true,
        manager: true,
      },
    });
  }

  async findAll(organizationId: string, page = 1, limit = 20, search?: string) {
    const skip = (page - 1) * limit;

    const where: Prisma.DepartmentWhereInput = {
      organizationId,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { code: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [departments, total] = await Promise.all([
      this.prisma.department.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        include: {
          parent: {
            select: { id: true, name: true },
          },
          manager: {
            select: { id: true, firstName: true, lastName: true },
          },
          _count: {
            select: { employees: true, kpis: true, reports: true },
          },
        },
      }),
      this.prisma.department.count({ where }),
    ]);

    return {
      data: departments,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const department = await this.prisma.department.findUnique({
      where: { id },
      include: {
        parent: true,
        children: true,
        manager: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        employees: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
        kpis: true,
        reports: true,
      },
    });

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    return department;
  }

  async update(id: string, updateDepartmentDto: any) {
    await this.findOne(id);

    return this.prisma.department.update({
      where: { id },
      data: updateDepartmentDto,
      include: {
        parent: true,
        manager: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    // Check for children
    const children = await this.prisma.department.count({
      where: { parentId: id },
    });

    if (children > 0) {
      throw new Error('Cannot delete department with child departments');
    }

    await this.prisma.department.delete({ where: { id } });

    return { message: 'Department deleted successfully' };
  }

  async getHierarchy(organizationId: string) {
    const departments = await this.prisma.department.findMany({
      where: { organizationId },
      include: {
        parent: {
          select: { id: true, name: true },
        },
        children: true,
      },
    });

    return this.buildHierarchy(departments);
  }

  private buildHierarchy(departments: any[], parentId?: string): any[] {
    return departments
      .filter((d) => d.parentId === parentId)
      .map((d) => ({
        ...d,
        children: this.buildHierarchy(departments, d.id),
      }));
  }
}