import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  // Hàm tìm người dùng bằng email (LUỒNG AUTH CŨ CỦA BẠN - GIỮ NGUYÊN)
  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  // ===================== PHẦN THÊM MỚI DÀNH CHO ADMIN =====================

  // 1. Lấy toàn bộ người dùng để đổ ra bảng
  async findAllForAdmin() {
    return await this.usersRepository.find({
      order: { id: 'DESC' }
    });
  }

  // 2. Admin duyệt trạng thái tài khoản (Từ pending -> active)
  async updateStatus(id: number, status: string) {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`Không tìm thấy user ID: ${id}`);
    
    user.status = status;
    // Đồng bộ với cột isActive cũ của Tuấn (active = 1, các trạng thái khác = 0)
    user.isActive = status === 'active' ? 1 : 0;

    return await this.usersRepository.save(user);
  }

  // 3. Admin tự tạo tài khoản mới (Cấp thẳng quyền không cần đăng ký)
  async createByAdmin(data: any) {
    const isOperator = data.role === 'operator';
    
    const newUser = this.usersRepository.create({
      fullName: data.fullName,
      email: data.email,
      role: data.role,
      // Pass giả định, trong thực tế sẽ chạy qua thư viện bcrypt
      passwordHash: '$2b$10$AdminTaoPassMacDinhTamThoiDeTest', 
      status: isOperator ? 'active' : 'pending',
      isActive: isOperator ? 1 : 0
    });
    
    return await this.usersRepository.save(newUser);
  }
}