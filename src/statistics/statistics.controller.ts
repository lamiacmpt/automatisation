import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { SimpleAuthGuard } from '../common/guards/simple-auth.guard';

@Controller('statistics')
@UseGuards(SimpleAuthGuard)
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('monthly-revenue')
  getMonthlyRevenue(
    @Query('year') year?: string,
    @Query('month') month?: string,
  ) {
    const yearNum = year ? parseInt(year) : undefined;
    const monthNum = month ? parseInt(month) : undefined;
    return this.statisticsService.getMonthlyRevenue(yearNum, monthNum);
  }

  @Get('top-clients')
  getTopClients(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit) : 5;
    return this.statisticsService.getTopClients(limitNum);
  }

  @Get('unpaid-invoices')
  getUnpaidInvoices() {
    return this.statisticsService.getUnpaidInvoices();
  }
}
