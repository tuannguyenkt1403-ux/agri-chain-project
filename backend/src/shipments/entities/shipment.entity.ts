import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('shipments')
export class Shipment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  code: string; // Mã lô hàng tự sinh (VD: AGC-042)

  @Column()
  productName: string; // Tên nông sản (VD: Cải thảo)

  @Column({ nullable: true })
  productDesc: string; // Mô tả thêm (VD: VietGAP, Đà Lạt)

  @Column()
  category: string; // Rau củ, Trái cây, Thịt

  @Column()
  farmerName: string; // Tên nông dân (Gộp chung họ và tên cho dễ quản lý)

  @Column('decimal', { precision: 10, scale: 2 })
  weight: number; // Khối lượng (kg)

  @Column({ default: 'pending' })
  status: string; // pending (Chờ duyệt), inspecting (Kiểm định), in_transit (Vận chuyển), warehoused (Nhập kho)

  @Column({ default: 'waiting' })
  inspectStatus: string; // waiting (Chờ), passed (Đạt), failed (Không đạt)

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}