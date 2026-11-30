import { Controller, Get } from '@nestjs/common';
import { isRenderHosted, RENDER_DEFAULT_ADMIN_KEY } from '../render-hosted';

@Controller()
export class HealthController {
  /** Корень без маршрута давал 404 — при открытии URL в браузере это путало с «API не работает». */
  @Get()
  root() {
    return {
      service: 'interviewpro-api',
      ok: true,
      docs: 'REST API; главная страница отсутствует.',
      endpoints: {
        health: '/health',
        questions: '/questions',
        adminPing: '/admin/ping (заголовок x-admin-key)',
      },
    };
  }

  @Get('health')
  health() {
    const explicit = Boolean(process.env.ADMIN_API_KEY?.trim());
    const onRender = isRenderHosted();
    return {
      status: 'ok',
      service: 'interviewpro-api',
      adminKeyConfigured: explicit || onRender,
      adminKeySource: explicit ? 'env' : onRender ? 'render-default' : 'none',
      adminKeyHint: explicit || !onRender ? undefined : RENDER_DEFAULT_ADMIN_KEY,
    };
  }
}