import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('users') // Phải khớp với tên bảng trong SQL
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'full_name', length: 150 }) // Khớp với VARCHAR(150)
  fullName: string;

  @Column({ unique: true, length: 150 })
  email: string;

  @Column({ name: 'password_hash', length: 255 }) // Khớp với password_hash
  passwordHash: string;

  @Column({
    type: 'enum',
    enum: ['farmer', 'operator', 'consumer', 'driver'], // THÊM 'driver' VÀO ĐÂY
    default: 'farmer'
  })
  role: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ name: 'is_active', type: 'tinyint', default: 1 }) // Khớp với TINYINT(1)
  isActive: number;

  // --- THÊM CỘT NÀY ĐỂ QUẢN TRỊ TRẠNG THÁI (CHỜ DUYỆT / HOẠT ĐỘNG) ---
  @Column({ default: 'pending' })
  status: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt: Date;
}