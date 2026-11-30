import { Module } from '@nestjs/common';
import { AdminModule } from './admin/admin.module';
import { HealthController } from './health/health.controller';
import { PrismaModule } from './prisma/prisma.module';
import { QuestionsModule } from './questions/questions.module';

@Module({
  imports: [PrismaModule, QuestionsModule, AdminModule],
  controllers: [HealthController],
})
export class AppModule {}