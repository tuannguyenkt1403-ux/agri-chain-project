import { Controller, Get, Post, Body, Patch, Param } from '@nestjs/common';
import { StandardsService } from './standards.service';

@Controller('standards')
export class StandardsController {
  constructor(private readonly stdService: StandardsService) {}

  @Get()
  findAll() { return this.stdService.findAll(); }

  @Post()
  create(@Body() data: any) { return this.stdService.create(data); }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.stdService.update(+id, data);
  }
}