import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { User } from './users/user.entity';

// Import các Module anh em mình vừa xây dựng
import { TransportsModule } from './transports/transports.module';
import { InspectionsModule } from './inspections/inspections.module';
import { ShipmentsModule } from './shipments/shipments.module';
import { ReportsModule } from './reports/reports.module';
import { StandardsModule } from './standards/standards.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: '',
      database: 'agri_chain',
      
      // MẸO CỰC HAY: Thay vì gõ tay từng Entity (bảng), dùng autoLoadEntities 
      // hệ thống sẽ tự động quét và nạp toàn bộ các bảng mới tạo.
      autoLoadEntities: true, 
      synchronize: true,
    }),
    
    // Các Module mặc định của Tuấn
    AuthModule,
    UsersModule,

    // Gắn các Module mới vào "Bảng điện tổng" ở đây:
    ShipmentsModule,
    InspectionsModule,
    TransportsModule,
    ReportsModule,
    StandardsModule,
  ],
})
export class AppModule {}