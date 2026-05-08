import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module'; // Import Module Users vào đây
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    UsersModule, // Đưa UsersModule vào đây
    JwtModule.register({
      global: true,
      secret: 'AGRI_CHAIN_SECRET_KEY',
      signOptions: { expiresIn: '60m' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}