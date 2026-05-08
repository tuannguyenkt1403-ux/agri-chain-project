import { Controller, Get, Post, Body, Patch, Param } from '@nestjs/common';
import { ShipmentsService } from './shipments.service';

@Controller('shipments')
export class ShipmentsController {
  constructor(private readonly shipmentsService: ShipmentsService) {}

  // Nông dân gọi API này: POST http://localhost:3000/shipments
  @Post()
  create(@Body() createShipmentDto: any) {
    return this.shipmentsService.createShipment(createShipmentDto);
  }

  // Điều phối viên gọi API này: GET http://localhost:3000/shipments
  @Get()
  findAll() {
    return this.shipmentsService.findAll();
  }

  // Điều phối viên cập nhật trạng thái: PATCH http://localhost:3000/shipments/1
  @Patch(':id')
  updateStatus(
    @Param('id') id: string, 
    @Body() updateData: { status?: string; inspectStatus?: string }
  ) {
    return this.shipmentsService.updateStatus(+id, updateData);
  }
}