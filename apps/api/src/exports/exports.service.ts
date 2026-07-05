import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { ReportFormat } from '@prisma/client';
import * as ExcelJS from 'exceljs';
import * as PDFDocument from 'pdfkit';

@Injectable()
export class ExportsService {
  constructor(private prisma: PrismaService) {}

  async create(exportDto: any, user: any) {
    return this.prisma.export.create({
      data: {
        name: exportDto.name,
        format: exportDto.format,
        reportId: exportDto.reportId,
        filters: exportDto.filters,
        parameters: exportDto.parameters,
        organizationId: user.organizationId,
        userId: user.sub,
      },
      include: {
        report: true,
        user: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
      },
    });
  }

  async findAll(organizationId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [exports, total] = await Promise.all([
      this.prisma.export.findMany({
        where: { organizationId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          report: {
            select: { id: true, title: true, type: true },
          },
          user: {
            select: { id: true, email: true, firstName: true, lastName: true },
          },
        },
      }),
      this.prisma.export.count({ where: { organizationId } }),
    ]);

    return {
      data: exports,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const exportRecord = await this.prisma.export.findUnique({
      where: { id },
      include: {
        report: true,
        user: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
      },
    });

    if (!exportRecord) {
      throw new NotFoundException('Export not found');
    }

    return exportRecord;
  }

  async download(id: string) {
    const exportRecord = await this.findOne(id);
    return exportRecord;
  }

  async getStatus(id: string) {
    const exportRecord = await this.findOne(id);
    return {
      id: exportRecord.id,
      status: exportRecord.status,
      fileUrl: exportRecord.fileUrl,
      fileSize: exportRecord.fileSize,
      completedAt: exportRecord.completedAt,
      error: exportRecord.error,
    };
  }

  async exportToExcel(reportData: any, title: string): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Report');

    // Title
    worksheet.mergeCells('A1:D1');
    worksheet.getCell('A1').value = title;
    worksheet.getCell('A1').font = { size: 16, bold: true };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    // Data
    if (Array.isArray(reportData) && reportData.length > 0) {
      const headers = Object.keys(reportData[0]);
      const headerRow = worksheet.addRow(headers);
      headerRow.font = { bold: true };

      reportData.forEach((row: any) => {
        worksheet.addRow(Object.values(row));
      });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    return buffer as Buffer;
  }

  async exportToCSV(reportData: any): Promise<string> {
    if (!Array.isArray(reportData) || reportData.length === 0) {
      return '';
    }

    const headers = Object.keys(reportData[0]);
    const rows = reportData.map((row: any) =>
      headers.map((header) => {
        const value = row[header];
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        return value;
      }).join(',')
    );

    return [headers.join(','), ...rows].join('\n');
  }

  async exportToPDF(reportData: any, title: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument();
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Title
      doc.fontSize(20).text(title, { align: 'center' });
      doc.moveDown();

      // Data
      if (Array.isArray(reportData) && reportData.length > 0) {
        doc.fontSize(12);
        reportData.forEach((row: any, index: number) => {
          if (index > 0) doc.moveDown(0.5);
          const rowText = Object.entries(row)
            .map(([key, value]) => `${key}: ${value}`)
            .join(' | ');
          doc.text(rowText);
        });
      }

      doc.end();
    });
  }
}