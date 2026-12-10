import { Injectable } from '@nestjs/common';
import {
  AbilityBuilder,
  createMongoAbility,
  type MongoAbility,
} from '@casl/ability';
import { UsersService } from '../users/users.service.js';

export type AppAbility = MongoAbility<[string, any]>;

@Injectable()
export class CaslAbilityFactory {
  constructor(private readonly usersService: UsersService) {}

  async createForUser(userId: string): Promise<AppAbility> {
    const user = await this.usersService.findUserPermissions(userId);
    const { can, cannot, build } = new AbilityBuilder<AppAbility>(
      createMongoAbility,
    );
    const permissions = user.userRoles.flatMap((link) =>
      link.role.rolePermissions.map((rp) => rp.permission),
    );

    for (const permission of permissions) {
      const actions =
        permission.action === 'manage'
          ? ['manage', 'create', 'read', 'update', 'delete']
          : [permission.action];
      const conditions = this.resolveConditions(
        permission.subject,
        permission.conditions,
        userId,
      );
      for (const action of actions) {
        if (permission.inverted) {
          if (conditions) cannot(action, permission.subject, conditions);
          else cannot(action, permission.subject);
        } else if (conditions) can(action, permission.subject, conditions);
        else can(action, permission.subject);
      }
    }
    return build();
  }

  private resolveConditions(
    subject: string,
    conditions: Record<string, unknown> | null,
    userId: string,
  ) {
    if (!conditions) return undefined;
    if (subject === 'Book') {
      const resolved: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(conditions)) {
        if (key !== 'createdById')
          throw new Error('Kondisi permission Book tidak valid');
        resolved[key] = value === '$user.id' ? userId : value;
      }
      return resolved;
    }
    return conditions;
  }
}
