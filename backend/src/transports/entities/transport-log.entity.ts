import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('transport_logs')
export class TransportLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  shipmentCode: string; // Mã lô hàng đang chở

  @Column()
  licensePlate: string; // Biển số xe

  @Column('decimal', { precision: 10, scale: 6, nullable: true })
  latitude: number;

  @Column('decimal', { precision: 10, scale: 6, nullable: true })
  longitude: number;

  @Column('decimal', { precision: 5, scale: 2 })
  temperature: number; // Nhiệt độ thực tế

  @Column('decimal', { precision: 5, scale: 2, nullable: true })
  humidity: number; // Độ ẩm (DHT11)

  @Column()
  statusAlert: string; // NORMAL, WARNING, CRITICAL

  @Column({ type: 'text', nullable: true })
  note: string;

  @CreateDateColumn()
  timestamp: Date; // Tự động chốt giờ lưu
}