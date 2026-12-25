import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export type SyncPayloadResponse = {
  payload: Record<string, unknown> | null;
  updatedAt: string | null;
};

@Injectable()
export class SyncService {
  constructor(private readonly prisma: PrismaService) {}

  async getProgress(userId: string): Promise<SyncPayloadResponse> {
    const row = await this.prisma.userProgress.findUnique({ where: { userId } });
    if (!row) return { payload: null, updatedAt: null };
    return {
      payload: row.payload as Record<string, unknown>,
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  async putProgress(userId: string, payload: Record<string, unknown>): Promise<SyncPayloadResponse> {
    const row = await this.prisma.userProgress.upsert({
      where: { userId },
      create: {
        userId,
        payload: payload as Prisma.InputJsonValue,
      },
      update: {
        payload: payload as Prisma.InputJsonValue,
      },
    });
    return {
      payload: row.payload as Record<string, unknown>,
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}