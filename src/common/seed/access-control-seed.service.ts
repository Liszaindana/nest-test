import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { Role } from '../../roles/entities/role.entity.js';
import { UserRole } from '../../roles/entities/user-role.entity.js';
import { Permission } from '../../permissions/entities/permission.entity.js';
import { RolePermission } from '../../permissions/entities/role-permission.entity.js';

@Injectable()
export class AccessControlSeedService implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Role) private readonly roles: Repository<Role>,
    @InjectRepository(UserRole)
    private readonly userRoles: Repository<UserRole>,
    @InjectRepository(Permission)
    private readonly permissions: Repository<Permission>,
    @InjectRepository(RolePermission)
    private readonly rolePermissions: Repository<RolePermission>,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const [admin, editor, user] = await Promise.all([
      this.ensureRole('admin', 'Administrator'),
      this.ensureRole('editor', 'Pengelola buku miliknya'),
      this.ensureRole('user', 'Pengguna biasa'),
    ]);

    const rules = [
      ...['Book', 'User', 'Role', 'Permission'].map((subject) => ({
        role: admin,
        action: 'manage',
        subject,
        conditions: null as Record<string, unknown> | null,
      })),
      { role: editor, action: 'create', subject: 'Book', conditions: null },
      { role: editor, action: 'read', subject: 'Book', conditions: null },
      {
        role: editor,
        action: 'update',
        subject: 'Book',
        conditions: { createdById: '$user.id' },
      },
      { role: user, action: 'read', subject: 'Book', conditions: null },
    ];

    for (const rule of rules) {
      const permission = await this.ensurePermission(
        rule.action,
        rule.subject,
        rule.conditions,
      );
      const exists = await this.rolePermissions.findOneBy({
        roleId: rule.role.id,
        permissionId: permission.id,
      });
      if (!exists) {
        await this.rolePermissions.save(
          this.rolePermissions.create({
            roleId: rule.role.id,
            permissionId: permission.id,
            role: rule.role,
            permission,
          }),
        );
      }
    }

    const email = this.config
      .get<string>('BOOTSTRAP_ADMIN_EMAIL')
      ?.trim()
      .toLowerCase();
    const password = this.config.get<string>('BOOTSTRAP_ADMIN_PASSWORD');
    if (email && password) {
      let adminUser = await this.users.findOneBy({ email });
      if (!adminUser) {
        const passwordHash = await argon2.hash(password, {
          type: argon2.argon2id,
          memoryCost: 19456,
          timeCost: 2,
          parallelism: 1,
        });
        adminUser = await this.users.save(
          this.users.create({
            name: this.config.get<string>(
              'BOOTSTRAP_ADMIN_NAME',
              'Administrator',
            ),
            email,
            password: passwordHash,
            isActive: true,
          }),
        );
      }
      const assignment = await this.userRoles.findOneBy({
        userId: adminUser.id,
        roleId: admin.id,
      });
      if (!assignment)
        await this.userRoles.save(
          this.userRoles.create({
            userId: adminUser.id,
            roleId: admin.id,
            user: adminUser,
            role: admin,
          }),
        );
    }
  }

  private async ensureRole(name: string, description: string): Promise<Role> {
    let role = await this.roles.findOneBy({ name });
    if (!role)
      role = await this.roles.save(
        this.roles.create({ name, description, isActive: true }),
      );
    return role;
  }

  private async ensurePermission(
    action: string,
    subject: string,
    conditions: Record<string, unknown> | null,
  ): Promise<Permission> {
    const matches = await this.permissions.findBy({
      action,
      subject,
      inverted: false,
    });
    const found = matches.find(
      (permission) =>
        JSON.stringify(permission.conditions ?? null) ===
        JSON.stringify(conditions),
    );
    if (found) return found;
    return this.permissions.save(
      this.permissions.create({ action, subject, conditions, inverted: false }),
    );
  }
}
