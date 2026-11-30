import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';

@Injectable()
export class AdminApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const expected = process.env.ADMIN_API_KEY;
    if (!expected) {
      throw new UnauthorizedException('ADMIN_API_KEY is not configured on the server');
    }

    const req = context.switchToHttp().getRequest<Request>();
    const key = req.header('x-admin-key')?.trim();
    const expectedTrimmed = expected.trim();
    if (!key || key !== expectedTrimmed) {
      throw new UnauthorizedException('Invalid admin key');
    }
    return true;
  }
}