import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shipment } from './entities/shipment.entity';

@Injectable()
export class ShipmentsService {
  constructor(
    @InjectRepository(Shipment)
    private shipmentRepository: Repository<Shipment>,
  ) {}

  // 1. DÀNH CHO GIANG (NÔNG DÂN): Tạo lô hàng mới
  async createShipment(createData: any) {
    // Tự động đếm tổng số lô hàng để sinh mã AGC-XXX
    const totalCount = await this.shipmentRepository.count();
    const newCode = `AGC-${String(totalCount + 1).padStart(3, '0')}`; // Kết quả: AGC-001, AGC-042...

    const newShipment = this.shipmentRepository.create({
      ...createData,
      code: newCode,
      status: 'pending', // Mới tạo mặc định là Đang chờ Tuấn duyệt
      inspectStatus: 'waiting'
    });

    return await this.shipmentRepository.save(newShipment);
  }

  // 2. DÀNH CHO TUẤN (ĐIỀU PHỐI VIÊN): Lấy toàn bộ danh sách
  async findAll() {
    // Lấy danh sách và sắp xếp lô hàng mới nhất lên đầu
    return await this.shipmentRepository.find({
      order: { createdAt: 'DESC' }
    });
  }

  // 3. DÀNH CHO TUẤN (ĐIỀU PHỐI VIÊN): Cập nhật trạng thái
  async updateStatus(id: number, updateData: { status?: string; inspectStatus?: string }) {
    const shipment = await this.shipmentRepository.findOne({ where: { id } });
    if (!shipment) {
      throw new NotFoundException(`Không tìm thấy lô hàng ID: ${id}`);
    }

    // Cập nhật các trường được gửi lên
    Object.assign(shipment, updateData);
    return await this.shipmentRepository.save(shipment);
  }
}