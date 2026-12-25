import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PutSyncDto } from './dto/put-sync.dto';
import { SyncService } from './sync.service';

@Controller('sync')
@UseGuards(JwtAuthGuard)
export class SyncController {
  constructor(private readonly sync: SyncService) {}

  @Get('progress')
  getProgress(@CurrentUser() user: { userId: string }) {
    return this.sync.getProgress(user.userId);
  }

  @Put('progress')
  putProgress(@CurrentUser() user: { userId: string }, @Body() dto: PutSyncDto) {
    return this.sync.putProgress(user.userId, dto.payload);
  }
}