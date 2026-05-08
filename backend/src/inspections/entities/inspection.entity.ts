import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('inspections')
export class Inspection {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  shipmentCode: string;

  @Column()
  standardApplied: string;

  @Column('decimal', { precision: 5, scale: 3 })
  pesticideResult: number;

  @Column()
  microorganismResult: string;

  @Column({ nullable: true })
  labCertificate: string;

  @Column()
  finalResult: string; // 'Đạt' hoặc 'Không đạt'

  @Column({ type: 'text', nullable: true })
  note: string;

  @CreateDateColumn()
  createdAt: Date;
}