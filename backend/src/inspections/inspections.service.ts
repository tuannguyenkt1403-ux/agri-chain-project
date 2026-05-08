import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inspection } from './entities/inspection.entity';
// Cần Import thêm bảng Shipment để đổi trạng thái lô hàng
import { Shipment } from '../shipments/entities/shipment.entity'; 

@Injectable()
export class InspectionsService {
  constructor(
    @InjectRepository(Inspection)
    private inspectionRepo: Repository<Inspection>,
    @InjectRepository(Shipment)
    private shipmentRepo: Repository<Shipment>, // Tiêm bảng Shipment vào
  ) {}

  async createInspection(data: any) {
    // 1. Lưu Phiếu kiểm định
    const newInspection = this.inspectionRepo.create(data);
    const savedInspection = await this.inspectionRepo.save(newInspection);

    // 2. Tìm Lô hàng và đổi trạng thái
    const shipment = await this.shipmentRepo.findOne({ where: { code: data.shipmentCode } });
    if (shipment) {
      if (data.finalResult === 'Đạt') {
        shipment.status = 'in_transit'; // Chuyển sang Vận chuyển
        shipment.inspectStatus = 'passed';
      } else {
        shipment.status = 'rejected'; // Hủy lô
        shipment.inspectStatus = 'failed';
      }
      await this.shipmentRepo.save(shipment);
    }

    return savedInspection;
  }

  async getHistory() {
    return await this.inspectionRepo.find({
      order: { createdAt: 'DESC' },
      take: 20
    });
  }
}