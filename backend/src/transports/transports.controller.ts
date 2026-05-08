import { Controller, Get, Post, Body } from '@nestjs/common';
import { TransportsService } from './transports.service';

@Controller('transports')
export class TransportsController {
  constructor(private readonly transportsService: TransportsService) {}

  @Post('log')
  addLog(@Body() data: any) {
    return this.transportsService.addLog(data);
  }

  @Get('active')
  getLatestLogs() {
    return this.transportsService.getLatestLogs();
  }
}