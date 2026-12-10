import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UsersService } from '../../users/users.service.js';
import {
  PERMISSIONS_KEY,
  RequiredPermission,
} from '../decorators/permissions.decorator.js';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<RequiredPermission[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!required?.length) return true;
    const request = context
      .switchToHttp()
      .getRequest<{ user?: { id: string } }>();
    if (!request.user?.id) throw new ForbiddenException('User tidak ditemukan');
    const user = await this.usersService.findUserPermissions(request.user.id);
    const grants = user.userRoles.flatMap((link) =>
      link.role.rolePermissions.map((rp) => rp.permission),
    );
    const allowed = required.every(({ action, subject }) => {
      const matching = grants.filter(
        (grant) =>
          grant.subject === subject &&
          (grant.action === action || grant.action === 'manage'),
      );
      const hasGrant = matching.some((grant) => !grant.inverted);
      const hasUnconditionalDeny = matching.some(
        (grant) => grant.inverted && !grant.conditions,
      );
      return hasGrant && !hasUnconditionalDeny;
    });
    if (!allowed) {
      throw new ForbiddenException(
        'Anda tidak memiliki permission untuk melakukan aksi ini',
      );
    }
    return true;
  }
}
