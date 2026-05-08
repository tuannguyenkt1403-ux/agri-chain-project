import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InspectionsService } from './inspections.service';
import { InspectionsController } from './inspections.controller';
import { Inspection } from './entities/inspection.entity';
import { Shipment } from '../shipments/entities/shipment.entity'; // Import Shipment

@Module({
  // Bắt buộc phải có cả Inspection và Shipment ở đây
  imports: [TypeOrmModule.forFeature([Inspection, Shipment])], 
  controllers: [InspectionsController],
  providers: [InspectionsService],
})
export class InspectionsModule {}