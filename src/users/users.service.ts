import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity.js';
import { UserRole } from '../roles/entities/user-role.entity.js';
import { Role } from '../roles/entities/role.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
    @InjectRepository(Role) private readonly roleRepository: Repository<Role>,
  ) {}

  findAll(): Promise<User[]> {
    return this.userRepository.find({
      relations: { userRoles: { role: true } },
    });
  }

  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: { userRoles: { role: true } },
    });
    if (!user) throw new NotFoundException('User tidak ditemukan');
    return user;
  }

  findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email }, withDeleted: true });
  }

  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email })
      .getOne();
  }

  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
  }): Promise<User> {
    if (await this.findByEmail(data.email))
      throw new ConflictException('Email sudah digunakan');
    const user = await this.userRepository.save(
      this.userRepository.create({
        name: data.name,
        email: data.email,
        password: data.passwordHash,
      }),
    );
    const defaultRole = await this.roleRepository.findOneBy({
      name: 'user',
      isActive: true,
    });
    if (defaultRole) {
      await this.userRoleRepository.save(
        this.userRoleRepository.create({
          userId: user.id,
          roleId: defaultRole.id,
          user,
          role: defaultRole,
        }),
      );
    }
    return user;
  }

  async update(
    id: string,
    data: { name?: string; isActive?: boolean },
  ): Promise<User> {
    const user = await this.findById(id);
    return this.userRepository.save(this.userRepository.merge(user, data));
  }

  async remove(id: string): Promise<{ message: string; deletedId: string }> {
    const user = await this.findById(id);
    await this.userRepository.softRemove(user);
    return { message: `User ${id} berhasil dihapus`, deletedId: id };
  }

  async assignRole(userId: string, roleId: string): Promise<UserRole> {
    const user = await this.findById(userId);
    const role = await this.roleRepository.findOneBy({
      id: roleId,
      isActive: true,
    });
    if (!role)
      throw new NotFoundException('Role tidak ditemukan atau tidak aktif');
    const existing = await this.userRoleRepository.findOneBy({
      userId,
      roleId,
    });
    if (existing) return existing;
    return this.userRoleRepository.save(
      this.userRoleRepository.create({ userId, roleId, user, role }),
    );
  }

  async revokeRole(
    userId: string,
    roleId: string,
  ): Promise<{ message: string }> {
    await this.findById(userId);
    const assignment = await this.userRoleRepository.findOneBy({
      userId,
      roleId,
    });
    if (!assignment)
      throw new NotFoundException('Role tersebut tidak terhubung ke user');
    await this.userRoleRepository.remove(assignment);
    return { message: 'Role berhasil dicabut dari user' };
  }

  async findUserPermissions(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id: userId, isActive: true },
      relations: {
        userRoles: { role: { rolePermissions: { permission: true } } },
      },
    });
    if (!user)
      throw new NotFoundException('User tidak ditemukan atau tidak aktif');
    user.userRoles = user.userRoles.filter((link) => link.role.isActive);
    return user;
  }
}
