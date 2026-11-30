import { Controller, Get, UseGuards } from '@nestjs/common';
import { AdminApiKeyGuard } from '../auth/admin-api-key.guard';

@Controller('admin')
export class AdminController {
  @Get('ping')
  @UseGuards(AdminApiKeyGuard)
  ping() {
    return { ok: true };
  }
}