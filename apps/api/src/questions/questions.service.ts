import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, type Question as PrismaQuestion } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateQuestionDto } from './dto/create-question.dto';
import type { UpdateQuestionDto } from './dto/update-question.dto';

export type QuestionResponse = {
  id: string;
  category: string;
  subcategory?: string;
  framework?: string;
  difficulty: string;
  title: string;
  answer: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

@Injectable()
export class QuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  private map(row: PrismaQuestion): QuestionResponse {
    return {
      id: row.id,
      category: row.category,
      subcategory: row.subcategory ?? undefined,
      framework: row.framework ?? undefined,
      difficulty: row.difficulty,
      title: row.title,
      answer: row.answer,
      tags: row.tags,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  async findAll(filters: {
    category?: string;
    subcategory?: string;
    framework?: string;
    difficulty?: string;
  }): Promise<QuestionResponse[]> {
    const rows = await this.prisma.question.findMany({
      where: {
        category: filters.category,
        subcategory: filters.subcategory,
        framework: filters.framework,
        difficulty: filters.difficulty,
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    return rows.map((r) => this.map(r));
  }

  async findOne(id: string): Promise<QuestionResponse> {
    const row = await this.prisma.question.findUnique({ where: { id } });
    if (!row) throw new NotFoundException(`Question ${id} not found`);
    return this.map(row);
  }

  async create(dto: CreateQuestionDto): Promise<QuestionResponse> {
    try {
      const row = await this.prisma.question.create({
        data: {
          id: dto.id,
          category: dto.category,
          subcategory: dto.subcategory ?? null,
          framework: dto.framework ?? null,
          difficulty: dto.difficulty,
          title: dto.title,
          answer: dto.answer,
          tags: dto.tags,
        },
      });
      return this.map(row);
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException(
          `Вопрос с id «${dto.id}» уже есть. Сгенерируйте другой id или измените его вручную.`,
        );
      }
      throw e;
    }
  }

  async update(id: string, dto: UpdateQuestionDto): Promise<QuestionResponse> {
    await this.findOne(id);
    try {
      const row = await this.prisma.question.update({
        where: { id },
        data: {
          id: dto.id,
          category: dto.category,
          subcategory: dto.subcategory === undefined ? undefined : dto.subcategory || null,
          framework: dto.framework === undefined ? undefined : dto.framework || null,
          difficulty: dto.difficulty,
          title: dto.title,
          answer: dto.answer,
          tags: dto.tags,
        },
      });
      return this.map(row);
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException(
          `Нельзя сохранить: id «${dto.id ?? id}» уже занят другим вопросом.`,
        );
      }
      throw e;
    }
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.question.delete({ where: { id } });
  }

  async removeMany(ids: string[]): Promise<{ deleted: number }> {
    const unique = [...new Set(ids.map((id) => id.trim()).filter(Boolean))];
    const result = await this.prisma.question.deleteMany({
      where: { id: { in: unique } },
    });
    return { deleted: result.count };
  }
}