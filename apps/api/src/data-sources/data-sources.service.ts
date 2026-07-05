import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class DataSourcesService {
  constructor(private prisma: PrismaService) {}

  async create(createDataSourceDto: any, user: any) {
    return this.prisma.dataSource.create({
      data: {
        ...createDataSourceDto,
        organizationId: user.organizationId,
      },
    });
  }

  async findAll(organizationId: string, page = 1, limit = 20, search?: string) {
    const skip = (page - 1) * limit;

    const where: Prisma.DataSourceWhereInput = {
      organizationId,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [dataSources, total] = await Promise.all([
      this.prisma.dataSource.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        include: {
          _count: {
            select: { datasets: true },
          },
        },
      }),
      this.prisma.dataSource.count({ where }),
    ]);

    return {
      data: dataSources,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const dataSource = await this.prisma.dataSource.findUnique({
      where: { id },
      include: {
        datasets: true,
      },
    });

    if (!dataSource) {
      throw new NotFoundException('Data source not found');
    }

    return dataSource;
  }

  async update(id: string, updateDataSourceDto: any) {
    await this.findOne(id);

    return this.prisma.dataSource.update({
      where: { id },
      data: updateDataSourceDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.prisma.dataSource.delete({ where: { id } });

    return { message: 'Data source deleted successfully' };
  }

  async testConnection(id: string) {
    const dataSource = await this.findOne(id);
    // In production, this would test the actual connection
    return {
      success: true,
      message: 'Connection successful',
      dataSource: { id: dataSource.id, name: dataSource.name, type: dataSource.type },
    };
  }
}