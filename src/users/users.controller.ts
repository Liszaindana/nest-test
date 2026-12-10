import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { UsersService } from './users.service.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@Controller('users')
@RequirePermissions({ action: 'manage', subject: 'User' })
export class UsersController {
  constructor(private readonly usersService: UsersService) {}
  @Get() findAll() {
    return this.usersService.findAll();
  }
  @Get(':id') findOne(@Param('id') id: string) {
    return this.usersService.findById(id);
  }
  @Patch(':id') update(@Param('id') id: string, @Body() body: UpdateUserDto) {
    return this.usersService.update(id, body);
  }
  @Delete(':id') remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
  @Post(':id/roles/:roleId') assignRole(
    @Param('id') id: string,
    @Param('roleId') roleId: string,
  ) {
    return this.usersService.assignRole(id, roleId);
  }
  @Delete(':id/roles/:roleId') revokeRole(
    @Param('id') id: string,
    @Param('roleId') roleId: string,
  ) {
    return this.usersService.revokeRole(id, roleId);
  }
}
