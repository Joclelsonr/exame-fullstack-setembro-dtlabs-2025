import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DbService } from 'src/modules/db/db.service';
import { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly DBService: DbService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const token = (request.headers['authorization'] as string)?.split(
      ' ',
    )[1] as string | undefined;
    if (!token) {
      throw new UnauthorizedException('No token provided');
    }

    try {
      const payload: { sub: string } = this.jwtService.verify(token, {
        algorithms: ['HS256'],
      });
      const user = await this.DBService.user.findUnique({
        where: { id: payload.sub },
      });
      if (!user) {
        throw new UnauthorizedException('User not found');
      }
      request.user = user;
      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid token', { cause: error });
    }
  }
}
