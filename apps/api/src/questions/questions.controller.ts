import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminApiKeyGuard } from '../auth/admin-api-key.guard';
import { BulkDeleteDto } from './dto/bulk-delete.dto';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { QuestionsService } from './questions.service';

@Controller('questions')
export class QuestionsController {
  constructor(private readonly questions: QuestionsService) {}

  @Get()
  findAll(
    @Query('category') category?: string,
    @Query('subcategory') subcategory?: string,
    @Query('framework') framework?: string,
    @Query('difficulty') difficulty?: string,
  ) {
    return this.questions.findAll({ category, subcategory, framework, difficulty });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.questions.findOne(id);
  }

  @Post()
  @UseGuards(AdminApiKeyGuard)
  create(@Body() dto: CreateQuestionDto) {
    return this.questions.create(dto);
  }

  @Post('bulk-delete')
  @UseGuards(AdminApiKeyGuard)
  bulkDelete(@Body() dto: BulkDeleteDto) {
    return this.questions.removeMany(dto.ids);
  }

  @Patch(':id')
  @UseGuards(AdminApiKeyGuard)
  update(@Param('id') id: string, @Body() dto: UpdateQuestionDto) {
    return this.questions.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(AdminApiKeyGuard)
  async remove(@Param('id') id: string) {
    await this.questions.remove(id);
    return { ok: true };
  }
}