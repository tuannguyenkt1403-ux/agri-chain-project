import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Standard } from './entities/standard.entity';

@Injectable()
export class StandardsService {
  constructor(
    @InjectRepository(Standard)
    private stdRepo: Repository<Standard>,
  ) {}

  // Lấy danh sách tiêu chuẩn để hiển thị lên bảng
  async findAll() {
    return await this.stdRepo.find({ order: { id: 'ASC' } });
  }

  // Admin thêm tiêu chuẩn mới
  async create(data: any) {
    const newStd = this.stdRepo.create(data);
    return await this.stdRepo.save(newStd);
  }

  // Admin cập nhật (Sửa số liệu hoặc Đổi trạng thái)
  async update(id: number, data: any) {
    const std = await this.stdRepo.findOne({ where: { id } });
    if (!std) throw new NotFoundException('Không tìm thấy tiêu chuẩn');
    
    Object.assign(std, data);
    return await this.stdRepo.save(std);
  }

  // API Cực xịn: Dành cho module Kiểm định & Vận chuyển gọi sang để check chéo
  async getActiveStandardByCategory(category: string) {
    return await this.stdRepo.findOne({ 
      where: { category, status: 'active' } 
    });
  }
}