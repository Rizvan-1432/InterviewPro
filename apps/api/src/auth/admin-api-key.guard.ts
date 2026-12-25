import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { isRenderHosted, RENDER_DEFAULT_ADMIN_KEY } from '../render-hosted';

@Injectable()
export class AdminApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const expected =
      process.env.ADMIN_API_KEY?.trim() ||
      (isRenderHosted() ? RENDER_DEFAULT_ADMIN_KEY : undefined);
    if (!expected) {
      throw new UnauthorizedException('Ключ администратора не настроен на сервере');
    }

    const req = context.switchToHttp().getRequest<Request>();
    const key = req.header('x-admin-key')?.trim();
    const expectedTrimmed = expected;
    if (!key || key !== expectedTrimmed) {
      throw new UnauthorizedException('Неверный ключ администратора');
    }
    return true;
  }
}