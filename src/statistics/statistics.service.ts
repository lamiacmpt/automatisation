import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Invoice } from '../invoices/entities/invoice.entity';
import { InvoiceStatus } from '../common/enums/invoice-status.enum';

@Injectable()
export class StatisticsService {
  constructor(
    @InjectRepository(Invoice)
    private invoicesRepository: Repository<Invoice>,
  ) {}

  async getMonthlyRevenue(year?: number, month?: number) {
    const now = new Date();
    const targetYear = year || now.getFullYear();
    const targetMonth = month || now.getMonth() + 1;

    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59);

    const invoices = await this.invoicesRepository.find({
      where: {
        issueDate: Between(startDate, endDate),
        status: InvoiceStatus.PAID,
      },
      relations: ['client'],
    });

    const totalRevenue = invoices.reduce(
      (sum, invoice) => sum + Number(invoice.totalTTC),
      0,
    );

    return {
      year: targetYear,
      month: targetMonth,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      invoiceCount: invoices.length,
      invoices,
    };
  }

  async getTopClients(limit: number = 5) {
    const invoices = await this.invoicesRepository.find({
      where: { status: InvoiceStatus.PAID },
      relations: ['client'],
    });

    const clientTotals = invoices.reduce(
      (acc, invoice) => {
        const clientId = invoice.clientId;
        if (!acc[clientId]) {
          acc[clientId] = {
            client: invoice.client,
            total: 0,
            invoiceCount: 0,
          };
        }
        acc[clientId].total += Number(invoice.totalTTC);
        acc[clientId].invoiceCount += 1;
        return acc;
      },
      {} as Record<
        number,
        { client: any; total: number; invoiceCount: number }
      >,
    );

    const topClients = Object.values(clientTotals)
      .sort((a, b) => b.total - a.total)
      .slice(0, limit)
      .map((item) => ({
        client: item.client,
        totalRevenue: Number(item.total.toFixed(2)),
        invoiceCount: item.invoiceCount,
      }));

    return topClients;
  }

  async getUnpaidInvoices() {
    const invoices = await this.invoicesRepository.find({
      where: { status: InvoiceStatus.SENT },
      relations: ['client'],
      order: { dueDate: 'ASC' },
    });

    const now = new Date();
    const overdueInvoices = invoices.filter((invoice) => {
      if (!invoice.dueDate) return false;
      return new Date(invoice.dueDate) < now;
    });

    const totalUnpaid = invoices.reduce(
      (sum, invoice) => sum + Number(invoice.totalTTC),
      0,
    );

    const totalOverdue = overdueInvoices.reduce(
      (sum, invoice) => sum + Number(invoice.totalTTC),
      0,
    );

    return {
      totalUnpaid: Number(totalUnpaid.toFixed(2)),
      totalOverdue: Number(totalOverdue.toFixed(2)),
      invoiceCount: invoices.length,
      overdueCount: overdueInvoices.length,
      invoices,
      overdueInvoices,
    };
  }
}
