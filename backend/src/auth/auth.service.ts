import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async signIn(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    
    // So sánh mật khẩu thô với password_hash trong DB
    if (user?.passwordHash !== pass) {
      throw new UnauthorizedException('Tài khoản hoặc mật khẩu không đúng');
    }

    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      access_token: await this.jwtService.signAsync(payload),
      user: {
        id: user.id,
        fullName: user.fullName,
        role: user.role,

      },
      // Thêm vào trong class AuthService
async register(userData: any) {
  // Ở đây Tuấn nên gọi UsersService để save user vào DB Laragon
  // password_hash nên được lưu thô tạm thời hoặc dùng bcrypt nếu muốn kĩ
  const newUser = await this.usersService.create({
    email: userData.email,
    passwordHash: userData.password, // Khớp với DB của Tuấn
    fullName: userData.fullName,
    role: userData.role,
    isActive: 1
  });

  return this.signIn(newUser.email, userData.password); // Đăng ký xong cho đăng nhập luôn
}
    };
    
  }
  
}