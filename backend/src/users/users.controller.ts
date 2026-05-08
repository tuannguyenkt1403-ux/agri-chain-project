import { Controller, Get, Post, Body, Patch, Param } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Điều phối viên gọi: GET http://localhost:3000/users
  @Get()
  getAllUsers() {
    return this.usersService.findAllForAdmin();
  }

  // Điều phối viên gọi: PATCH http://localhost:3000/users/1/status
  @Patch(':id/status')
  updateUserStatus(
    @Param('id') id: string, 
    @Body('status') status: string
  ) {
    return this.usersService.updateStatus(+id, status);
  }

  // Điều phối viên gọi: POST http://localhost:3000/users/admin-create
  @Post('admin-create')
  createAdminUser(@Body() data: any) {
    return this.usersService.createByAdmin(data);
  }
}