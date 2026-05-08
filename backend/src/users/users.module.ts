import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller'; // <-- THÊM DÒNG NÀY
import { User } from './user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController], // <-- THÊM DÒNG NÀY
  providers: [UsersService],
  exports: [UsersService], // BẮT BUỘC có dòng này để Module Auth có thể mượn UsersService
})
export class UsersModule {}