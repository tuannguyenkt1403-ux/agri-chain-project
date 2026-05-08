import { Controller, Get, Post, Body } from '@nestjs/common';
import { InspectionsService } from './inspections.service';

@Controller('inspections')
export class InspectionsController {
  constructor(private readonly inspectionsService: InspectionsService) {}

  @Post()
  create(@Body() createData: any) {
    return this.inspectionsService.createInspection(createData);
  }

  @Get('history')
  getHistory() {
    return this.inspectionsService.getHistory();
  }
}