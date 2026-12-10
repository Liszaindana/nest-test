import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity.js';
import { RolePermission } from '../permissions/entities/role-permission.entity.js';
import { Permission } from '../permissions/entities/permission.entity.js';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role) private readonly roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
    @InjectRepository(RolePermission)
    private readonly rolePermissionRepository: Repository<RolePermission>,
  ) {}

  findAll(): Promise<Role[]> {
    return this.roleRepository.find({
      relations: { rolePermissions: { permission: true } },
    });
  }

  async findOne(id: string): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: { rolePermissions: { permission: true } },
    });
    if (!role) throw new NotFoundException(`Role ${id} tidak ditemukan`);
    return role;
  }

  async create(data: { name: string; description?: string }): Promise<Role> {
    if (await this.roleRepository.findOneBy({ name: data.name }))
      throw new ConflictException('Role sudah tersedia');
    return this.roleRepository.save(this.roleRepository.create(data));
  }

  async update(
    id: string,
    data: { name?: string; description?: string; isActive?: boolean },
  ): Promise<Role> {
    const role = await this.findOne(id);
    if (
      data.name &&
      data.name !== role.name &&
      (await this.roleRepository.findOneBy({ name: data.name }))
    )
      throw new ConflictException('Nama role sudah digunakan');
    return this.roleRepository.save(this.roleRepository.merge(role, data));
  }

  async remove(id: string): Promise<{ message: string; deletedId: string }> {
    const role = await this.findOne(id);
    await this.roleRepository.softRemove(role);
    return { message: `Role ${id} berhasil dihapus`, deletedId: id };
  }

  async assignPermission(
    roleId: string,
    permissionId: string,
  ): Promise<RolePermission> {
    const role = await this.findOne(roleId);
    const permission = await this.permissionRepository.findOneBy({
      id: permissionId,
    });
    if (!permission)
      throw new NotFoundException(`Permission ${permissionId} tidak ditemukan`);
    const existing = await this.rolePermissionRepository.findOneBy({
      roleId,
      permissionId,
    });
    if (existing) return existing;
    return this.rolePermissionRepository.save(
      this.rolePermissionRepository.create({
        roleId,
        permissionId,
        role,
        permission,
      }),
    );
  }

  async revokePermission(
    roleId: string,
    permissionId: string,
  ): Promise<{ message: string }> {
    await this.findOne(roleId);
    const relation = await this.rolePermissionRepository.findOneBy({
      roleId,
      permissionId,
    });
    if (!relation)
      throw new NotFoundException(
        'Permission tersebut tidak terhubung ke role',
      );
    await this.rolePermissionRepository.remove(relation);
    return { message: 'Permission berhasil dicabut dari role' };
  }
}
