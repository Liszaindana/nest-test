import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: { sub: string }) {
    try {
      const user = await this.usersService.findById(payload.sub);
      if (!user.isActive) throw new UnauthorizedException('Akun tidak aktif');
      return { id: user.id, name: user.name, email: user.email };
    } catch {
      throw new UnauthorizedException(
        'Token tidak valid atau akun tidak aktif',
      );
    }
  }
}
