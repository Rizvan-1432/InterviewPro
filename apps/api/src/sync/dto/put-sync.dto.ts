import { IsObject } from 'class-validator';

export class PutSyncDto {
  @IsObject()
  payload!: Record<string, unknown>;
}