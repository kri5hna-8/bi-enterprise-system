import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class CustomersService {
  constructor(private prisma: PrismaService) {}

  async create(createCustomerDto: any, organizationId: string) {
    const code = `CUST-${Date.now()}`;
    return this.prisma.customer.create({
      data: {
        ...createCustomerDto,
        code,
      },
    });
  }

  async findAll(organizationId: string, page = 1, limit = 20, params: any = {}) {
    const { search, type, segment, isActive, country } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.CustomerWhereInput = {
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { code: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { company: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(type && { type }),
      ...(segment && { segment }),
      ...(isActive !== undefined && { isActive }),
      ...(country && { country }),
    };

    const [customers, total] = await Promise.all([
      this.prisma.customer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          contacts: true,
          _count: {
            select: { sales: true },
          },
        },
      }),
      this.prisma.customer.count({ where }),
    ]);

    return {
      data: customers,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const customer = await this.prisma.customer.findUnique({
      where: { id },
      include: {
        contacts: true,
        sales: {
          take: 10,
          orderBy: { saleDate: 'desc' },
          include: {
            employee: {
              select: { id: true, firstName: true, lastName: true },
            },
          },
        },
      },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return customer;
  }

  async update(id: string, updateCustomerDto: any) {
    await this.findOne(id);

    return this.prisma.customer.update({
      where: { id },
      data: updateCustomerDto,
      include: {
        contacts: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.prisma.customer.delete({ where: { id } });

    return { message: 'Customer deleted successfully' };
  }
}