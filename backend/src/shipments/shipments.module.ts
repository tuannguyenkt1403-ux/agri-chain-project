import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShipmentsController } from './shipments.controller';
import { ShipmentsService } from './shipments.service';
import { Shipment } from './entities/shipment.entity'; // Đường dẫn trỏ vào file entity bạn vừa gửi

@Module({
  // Nhúng bảng Shipment vào module này để Service có thể gọi các hàm find, save, update...
  imports: [TypeOrmModule.forFeature([Shipment])], 
  controllers: [ShipmentsController],
  providers: [ShipmentsService],
  exports: [ShipmentsService] // Export ra để các module khác (như Vận chuyển, Kiểm định) có thể dùng ké nếu cần
})
export class ShipmentsModule {}