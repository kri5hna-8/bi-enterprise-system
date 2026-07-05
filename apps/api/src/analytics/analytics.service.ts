import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { subMonths, startOfMonth, endOfMonth, format } from 'date-fns';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getSalesAnalytics(organizationId: string, params: any) {
    const { period = '12months', departmentId } = params;

    const months = parseInt(period.replace('months', '')) || 12;
    const startDate = startOfMonth(subMonths(new Date(), months - 1));
    const endDate = endOfMonth(new Date());

    const where: any = {
      saleDate: {
        gte: startDate,
        lte: endDate,
      },
    };

    if (departmentId) {
      where.employee = { departmentId };
    }

    const sales = await this.prisma.sale.findMany({
      where,
      include: {
        employee: {
          include: {
            department: true,
          },
        },
        customer: true,
        product: true,
      },
    });

    // Group by month
    const monthlyData: Record<string, any> = {};
    for (let i = 0; i < months; i++) {
      const monthDate = subMonths(new Date(), months - 1 - i);
      const monthKey = format(monthDate, 'yyyy-MM');
      monthlyData[monthKey] = {
        month: monthKey,
        revenue: 0,
        profit: 0,
        orders: 0,
        quantity: 0,
      };
    }

    sales.forEach((sale) => {
      const monthKey = format(sale.saleDate, 'yyyy-MM');
      if (monthlyData[monthKey]) {
        monthlyData[monthKey].revenue += Number(sale.totalAmount);
        monthlyData[monthKey].profit += Number(sale.profit || 0);
        monthlyData[monthKey].orders += 1;
        monthlyData[monthKey].quantity += sale.quantity;
      }
    });

    return Object.values(monthlyData);
  }

  async getRevenueByRegion(organizationId: string) {
    const sales = await this.prisma.sale.findMany({
      where: {
        organizationId,
      },
      include: {
        employee: true,
      },
    });

    const regionData: Record<string, any> = {};

    sales.forEach((sale) => {
      const region = sale.region || 'Unknown';
      if (!regionData[region]) {
        regionData[region] = {
          region,
          revenue: 0,
          orders: 0,
          profit: 0,
        };
      }
      regionData[region].revenue += Number(sale.totalAmount);
      regionData[region].orders += 1;
      regionData[region].profit += Number(sale.profit || 0);
    });

    return Object.values(regionData).sort((a: any, b: any) => b.revenue - a.revenue);
  }

  async getTopProducts(organizationId: string, limit = 10) {
    const sales = await this.prisma.sale.findMany({
      where: { organizationId },
      include: {
        product: true,
      },
    });

    const productData: Record<string, any> = {};

    sales.forEach((sale) => {
      if (!sale.product) return;
      const productId = sale.productId!;
      if (!productData[productId]) {
        productData[productId] = {
          id: productId,
          name: sale.product.name,
          code: sale.product.code,
          category: sale.product.category,
          revenue: 0,
          quantity: 0,
          orders: 0,
        };
      }
      productData[productId].revenue += Number(sale.totalAmount);
      productData[productId].quantity += sale.quantity;
      productData[productId].orders += 1;
    });

    return Object.values(productData)
      .sort((a: any, b: any) => b.revenue - a.revenue)
      .slice(0, limit);
  }

  async getCustomerAnalytics(organizationId: string) {
    const [total, active, newCustomers, bySegment] = await Promise.all([
      this.prisma.customer.count(),
      this.prisma.customer.count({ where: { isActive: true } }),
      this.prisma.customer.count({
        where: {
          createdAt: {
            gte: subMonths(new Date(), 12),
          },
        },
      }),
      this.prisma.customer.groupBy({
        by: ['segment'],
        _count: true,
      }),
    ]);

    return {
      total,
      active,
      new: newCustomers,
      inactive: total - active,
      bySegment: bySegment.map((s) => ({
        segment: s.segment || 'Unknown',
        count: s._count,
      })),
    };
  }

  async getTrendAnalysis(organizationId: string, metric: string, periods: number = 12) {
    const startDate = startOfMonth(subMonths(new Date(), periods - 1));

    const sales = await this.prisma.sale.findMany({
      where: {
        organizationId,
        saleDate: { gte: startDate },
      },
    });

    const periodData: Record<string, number> = {};

    sales.forEach((sale) => {
      const periodKey = format(sale.saleDate, 'yyyy-MM');
      if (!periodData[periodKey]) {
        periodData[periodKey] = 0;
      }
      switch (metric) {
        case 'revenue':
          periodData[periodKey] += Number(sale.totalAmount);
          break;
        case 'profit':
          periodData[periodKey] += Number(sale.profit || 0);
          break;
        case 'orders':
          periodData[periodKey] += 1;
          break;
        default:
          periodData[periodKey] += Number(sale.totalAmount);
      }
    });

    return Object.entries(periodData).map(([period, value]) => ({
      period,
      value,
    }));
  }

  async getComparisonData(organizationId: string, dimension: string) {
    // Compare current period vs previous period
    const currentMonth = new Date();
    const previousMonth = subMonths(currentMonth, 1);
    const currentStart = startOfMonth(currentMonth);
    const currentEnd = endOfMonth(currentMonth);
    const previousStart = startOfMonth(previousMonth);
    const previousEnd = endOfMonth(previousMonth);

    const [currentData, previousData] = await Promise.all([
      this.prisma.sale.groupBy({
        by: [dimension as any],
        _sum: { totalAmount: true, quantity: true },
        _count: true,
        where: {
          organizationId,
          saleDate: { gte: currentStart, lte: currentEnd },
        },
      }),
      this.prisma.sale.groupBy({
        by: [dimension as any],
        _sum: { totalAmount: true, quantity: true },
        _count: true,
        where: {
          organizationId,
          saleDate: { gte: previousStart, lte: previousEnd },
        },
      }),
    ]);

    return {
      current: currentData.map((d) => ({
        [dimension]: d[dimension as any],
        revenue: d._sum.totalAmount || 0,
        quantity: d._sum.quantity || 0,
        orders: d._count,
      })),
      previous: previousData.map((d) => ({
        [dimension]: d[dimension as any],
        revenue: d._sum.totalAmount || 0,
        quantity: d._sum.quantity || 0,
        orders: d._count,
      })),
    };
  }

  async getDepartmentPerformance(organizationId: string) {
    const sales = await this.prisma.sale.findMany({
      where: { organizationId },
      include: {
        employee: {
          include: {
            department: true,
          },
        },
      },
    });

    const deptData: Record<string, any> = {};

    sales.forEach((sale) => {
      const dept = sale.employee.department;
      const deptName = dept?.name || 'Unknown';
      if (!deptData[deptName]) {
        deptData[deptName] = {
          department: deptName,
          revenue: 0,
          profit: 0,
          orders: 0,
          employees: new Set(),
        };
      }
      deptData[deptName].revenue += Number(sale.totalAmount);
      deptData[deptName].profit += Number(sale.profit || 0);
      deptData[deptName].orders += 1;
      deptData[deptName].employees.add(sale.employeeId);
    });

    return Object.values(deptData).map((d: any) => ({
      ...d,
      employeeCount: d.employees.size,
    }));
  }
}