import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  @Get('health')
  health() {
    return {
      status: 'ok',
      service: 'interviewpro-api',
      adminKeyConfigured: Boolean(process.env.ADMIN_API_KEY?.trim()),
    };
  }
}