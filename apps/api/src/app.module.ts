import { Module } from '@nestjs/common';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { HealthController } from './health/health.controller';
import { PrismaModule } from './prisma/prisma.module';
import { QuestionsModule } from './questions/questions.module';
import { SyncModule } from './sync/sync.module';
import { EvaluateModule } from './evaluate/evaluate.module';

@Module({
  imports: [PrismaModule, QuestionsModule, AdminModule, AuthModule, SyncModule, EvaluateModule],
  controllers: [HealthController],
})
export class AppModule {}