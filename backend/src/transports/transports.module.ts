import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransportsService } from './transports.service';
import { TransportsController } from './transports.controller';
import { TransportLog } from './entities/transport-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TransportLog])],
  controllers: [TransportsController],
  providers: [TransportsService],
})
export class TransportsModule {}