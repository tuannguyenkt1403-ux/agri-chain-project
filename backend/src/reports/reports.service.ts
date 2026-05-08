import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shipment } from '../shipments/entities/shipment.entity'; // Đọc ké bảng Lô hàng

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Shipment)
    private shipmentRepo: Repository<Shipment>,
  ) {}

  async getDashboardStats(month: string) {
    // Tạm thời lấy tất cả, trong thực tế sẽ dùng hàm Query Builder lọc theo biến 'month'
    const shipments = await this.shipmentRepo.find();

    // 1. Tính toán Tổng quan (Overview)
    const totalShipments = shipments.length;
    
    // Lô bị từ chối (failed KĐ hoặc bị rejected)
    const rejectedShipments = shipments.filter(s => s.status === 'rejected' || s.inspectStatus === 'failed').length;
    
    // Lô đạt chuẩn
    const passedShipments = shipments.filter(s => s.inspectStatus === 'passed').length;
    
    // Tỷ lệ đạt (Làm tròn, chống chia cho 0)
    const passRate = totalShipments > 0 
      ? Math.round((passedShipments / (passedShipments + rejectedShipments || 1)) * 100) 
      : 0;

    // Tổng sản lượng (Cộng dồn weight, đổi từ kg sang Tấn)
    const totalWeightKg = shipments.reduce((sum, s) => sum + Number(s.weight || 0), 0);
    const totalWeightTons = (totalWeightKg / 1000).toFixed(1);

    // 2. Phân bổ theo danh mục (Distribution)
    const categoriesCount = { 'Rau củ': 0, 'Trái cây': 0, 'Thịt': 0, 'Ngũ cốc': 0 };
    shipments.forEach(s => {
      // Nhóm lại theo Rau củ, Trái cây...
      if (categoriesCount[s.category] !== undefined) {
        categoriesCount[s.category]++;
      }
    });

    // Ép ra mảng phần trăm để Frontend vẽ biểu đồ
    const categoryStats = Object.keys(categoriesCount).map(key => ({
      name: key,
      percentage: totalShipments > 0 ? Math.round((categoriesCount[key] / totalShipments) * 100) : 0
    })).sort((a, b) => b.percentage - a.percentage);

    // 3. Trả về JSON chuẩn cho Giao diện
    return {
      overview: {
        total: totalShipments,
        passRate: passRate,
        totalVolume: totalWeightTons,
        rejected: rejectedShipments
      },
      categories: categoryStats,
      transport: {
        // Mock data cho Vận chuyển (Sẽ nối bảng transport_logs vào sau)
        onTime: totalShipments > 4 ? totalShipments - 4 : totalShipments,
        totalDelivered: totalShipments,
        tempWarnings: 7,
        tempViolations: 2,
        qrScans: 1248 // Điểm nhấn ăn tiền
      }
    };
  }
}