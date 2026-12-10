import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { RolesService } from './roles.service.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';

@Controller('roles')
@RequirePermissions({ action: 'manage', subject: 'Role' })
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}
  @Get() findAll() {
    return this.rolesService.findAll();
  }
  @Get(':id') findOne(@Param('id') id: string) {
    return this.rolesService.findOne(id);
  }
  @Post() create(@Body() body: CreateRoleDto) {
    return this.rolesService.create(body);
  }
  @Patch(':id') update(@Param('id') id: string, @Body() body: UpdateRoleDto) {
    return this.rolesService.update(id, body);
  }
  @Delete(':id') remove(@Param('id') id: string) {
    return this.rolesService.remove(id);
  }
  @Post(':id/permissions/:permissionId') assignPermission(
    @Param('id') id: string,
    @Param('permissionId') permissionId: string,
  ) {
    return this.rolesService.assignPermission(id, permissionId);
  }
  @Delete(':id/permissions/:permissionId') revokePermission(
    @Param('id') id: string,
    @Param('permissionId') permissionId: string,
  ) {
    return this.rolesService.revokePermission(id, permissionId);
  }
}
