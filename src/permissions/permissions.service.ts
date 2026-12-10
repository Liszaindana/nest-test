import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from './entities/permission.entity.js';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly repository: Repository<Permission>,
  ) {}
  findAll(): Promise<Permission[]> {
    return this.repository.find();
  }
  async findOne(id: string): Promise<Permission> {
    const permission = await this.repository.findOneBy({ id });
    if (!permission)
      throw new NotFoundException(`Permission ${id} tidak ditemukan`);
    return permission;
  }
  async create(data: {
    action: string;
    subject: string;
    conditions?: Record<string, unknown> | null;
    inverted?: boolean;
    description?: string;
  }): Promise<Permission> {
    this.validateConditions(data.subject, data.conditions);
    const existing = await this.repository.findBy({
      action: data.action,
      subject: data.subject,
      inverted: data.inverted ?? false,
    });
    if (
      existing.some(
        (item) =>
          JSON.stringify(item.conditions ?? null) ===
          JSON.stringify(data.conditions ?? null),
      )
    )
      throw new ConflictException(
        'Permission dengan aturan tersebut sudah ada',
      );
    return this.repository.save(this.repository.create(data));
  }
  async update(
    id: string,
    data: Partial<
      Pick<
        Permission,
        'action' | 'subject' | 'conditions' | 'inverted' | 'description'
      >
    >,
  ): Promise<Permission> {
    const permission = await this.findOne(id);
    const subject = data.subject ?? permission.subject;
    const conditions =
      data.conditions === undefined ? permission.conditions : data.conditions;
    this.validateConditions(subject, conditions);
    const duplicate = await this.repository.findBy({
      action: data.action ?? permission.action,
      subject,
      inverted: data.inverted ?? permission.inverted,
    });
    if (
      duplicate.some(
        (item) =>
          item.id !== id &&
          JSON.stringify(item.conditions ?? null) ===
            JSON.stringify(conditions ?? null),
      )
    )
      throw new ConflictException(
        'Permission dengan aturan tersebut sudah ada',
      );
    return this.repository.save(this.repository.merge(permission, data));
  }
  async remove(id: string): Promise<{ message: string; deletedId: string }> {
    const permission = await this.findOne(id);
    await this.repository.softRemove(permission);
    return { message: `Permission ${id} berhasil dihapus`, deletedId: id };
  }

  private validateConditions(
    subject: string,
    conditions?: Record<string, unknown> | null,
  ): void {
    if (conditions == null) return;
    const allowedBookOwner =
      subject === 'Book' &&
      Object.keys(conditions).length === 1 &&
      conditions.createdById === '$user.id';
    if (!allowedBookOwner) {
      throw new BadRequestException(
        'Kondisi yang didukung saat ini hanya Book.createdById: "$user.id"',
      );
    }
  }
}
