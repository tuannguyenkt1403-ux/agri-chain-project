import { Controller, Get, Query } from '@nestjs/common';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  // API: GET http://localhost:3000/reports/dashboard?month=6
  @Get('dashboard')
  getDashboard(@Query('month') month: string) {
    return this.reportsService.getDashboardStats(month || '6');
  }
}