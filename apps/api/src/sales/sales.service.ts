import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class SalesService {
  constructor(private prisma: PrismaService) {}

  async create(createSaleDto: any) {
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    return this.prisma.sale.create({
      data: {
        ...createSaleDto,
        orderNumber,
      },
      include: {
        employee: {
          include: {
            department: true,
          },
        },
        customer: true,
        product: true,
        saleItems: true,
      },
    });
  }

  async findAll(organizationId: string, page = 1, limit = 20, params: any = {}) {
    const { search, region, country, startDate, endDate, employeeId } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.SaleWhereInput = {
      ...(search && {
        OR: [
          { orderNumber: { contains: search, mode: 'insensitive' } },
          { customer: { name: { contains: search, mode: 'insensitive' } } },
        ],
      }),
      ...(region && { region }),
      ...(country && { country }),
      ...(employeeId && { employeeId }),
      ...(startDate && endDate && {
        saleDate: {
          gte: new Date(startDate),
          lte: new Date(endDate),
        },
      }),
    };

    const [sales, total] = await Promise.all([
      this.prisma.sale.findMany({
        where,
        skip,
        take: limit,
        orderBy: { saleDate: 'desc' },
        include: {
          employee: {
            select: { id: true, firstName: true, lastName: true, employeeCode: true },
          },
          customer: {
            select: { id: true, name: true, company: true },
          },
          product: {
            select: { id: true, name: true, code: true },
          },
        },
      }),
      this.prisma.sale.count({ where }),
    ]);

    return {
      data: sales,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const sale = await this.prisma.sale.findUnique({
      where: { id },
      include: {
        employee: {
          include: {
            department: true,
          },
        },
        customer: true,
        product: true,
        saleItems: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!sale) {
      throw new NotFoundException('Sale not found');
    }

    return sale;
  }

  async update(id: string, updateSaleDto: any) {
    await this.findOne(id);

    return this.prisma.sale.update({
      where: { id },
      data: updateSaleDto,
      include: {
        employee: true,
        customer: true,
        saleItems: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.prisma.sale.delete({ where: { id } });

    return { message: 'Sale deleted successfully' };
  }

  async getSummary(organizationId: string) {
    const { _sum, _avg } = await this.prisma.sale.aggregate({
      where: { organizationId },
      _sum: {
        totalAmount: true,
        profit: true,
        quantity: true,
        tax: true,
        discount: true,
      },
      _avg: {
        totalAmount: true,
      },
    });

    return {
      totalRevenue: _sum.totalAmount || 0,
      totalProfit: _sum.profit || 0,
      totalOrders: 0, // Will be set below
      totalQuantity: _sum.quantity || 0,
      avgOrderValue: _avg.totalAmount || 0,
    };
  }
}