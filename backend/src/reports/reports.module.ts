import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { Shipment } from '../shipments/entities/shipment.entity'; 

@Module({
  imports: [TypeOrmModule.forFeature([Shipment])], // Bắt buộc phải import Shipment thì mới có quyền đếm số lô
  controllers: [ReportsController],
  providers: [ReportsService]
})
export class ReportsModule {}