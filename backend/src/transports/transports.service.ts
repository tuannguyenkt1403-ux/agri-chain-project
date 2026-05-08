import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TransportLog } from './entities/transport-log.entity';

@Injectable()
export class TransportsService {
  constructor(
    @InjectRepository(TransportLog)
    private transportRepo: Repository<TransportLog>,
  ) {}

  // 1. Lưu log mới (Nhận từ Form web hoặc từ Mạch Arduino bắn lên)
  async addLog(data: any) {
    // Tự động tính toán mức độ cảnh báo nếu phần cứng không tự tính
    let alert = 'NORMAL';
    if (data.temperature >= 8.0 && data.temperature <= 10.0) alert = 'WARNING';
    if (data.temperature > 10.0) alert = 'CRITICAL';

    const newLog = this.transportRepo.create({
      ...data,
      statusAlert: alert
    });
    return await this.transportRepo.save(newLog);
  }

  // 2. Lấy tình trạng mới nhất của các xe đang chạy
  async getLatestLogs() {
    // Kỹ thuật lấy log mới nhất của từng lô hàng
    const logs = await this.transportRepo.query(`
      SELECT t1.*
      FROM transport_logs t1
      INNER JOIN (
          SELECT shipmentCode, MAX(timestamp) as max_time
          FROM transport_logs
          GROUP BY shipmentCode
      ) t2 ON t1.shipmentCode = t2.shipmentCode AND t1.timestamp = t2.max_time
      ORDER BY t1.timestamp DESC
    `);
    return logs;
  }
}