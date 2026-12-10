import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { PermissionsService } from './permissions.service.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { CreatePermissionDto } from './dto/create-permission.dto.js';
import { UpdatePermissionDto } from './dto/update-permission.dto.js';

@Controller('permissions')
@RequirePermissions({ action: 'manage', subject: 'Permission' })
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}
  @Get() findAll() {
    return this.permissionsService.findAll();
  }
  @Get(':id') findOne(@Param('id') id: string) {
    return this.permissionsService.findOne(id);
  }
  @Post() create(@Body() body: CreatePermissionDto) {
    return this.permissionsService.create(body);
  }
  @Patch(':id') update(
    @Param('id') id: string,
    @Body() body: UpdatePermissionDto,
  ) {
    return this.permissionsService.update(id, body);
  }
  @Delete(':id') remove(@Param('id') id: string) {
    return this.permissionsService.remove(id);
  }
}
