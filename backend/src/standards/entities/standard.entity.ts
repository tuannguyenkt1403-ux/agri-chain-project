import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('standards')
export class Standard {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  category: string; // Rau củ, Trái cây, Thịt, Ngũ cốc

  @Column()
  name: string; // VD: VietGAP Rau củ

  @Column('decimal', { precision: 5, scale: 3 })
  maxPesticide: number; // VD: 0.05 (ppm)

  @Column()
  maxMicroorganism: number; // VD: 100 (CFU)

  @Column('decimal', { precision: 4, scale: 1 })
  minTemp: number; // VD: 2.0 (°C)

  @Column('decimal', { precision: 4, scale: 1 })
  maxTemp: number; // VD: 10.0 (°C)

  @Column({ default: 'active' })
  status: string; // active (Đang dùng), inactive (Ngừng dùng)

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}