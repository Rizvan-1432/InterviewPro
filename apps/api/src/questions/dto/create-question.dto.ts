import { IsArray, IsIn, IsOptional, IsString, Matches, MinLength } from 'class-validator';
import { ALLOWED_CATEGORIES, ALLOWED_DIFFICULTIES } from '../allowed-catalog';

export class CreateQuestionDto {
  @IsString()
  @Matches(/^[a-z0-9][a-z0-9-]{1,80}$/i)
  id!: string;

  @IsString()
  @IsIn(ALLOWED_CATEGORIES)
  category!: (typeof ALLOWED_CATEGORIES)[number];

  @IsOptional()
  @IsString()
  subcategory?: string;

  @IsOptional()
  @IsString()
  framework?: string;

  @IsIn(ALLOWED_DIFFICULTIES)
  difficulty!: (typeof ALLOWED_DIFFICULTIES)[number];

  @IsString()
  @MinLength(3)
  title!: string;

  @IsString()
  @MinLength(3)
  answer!: string;

  @IsArray()
  @IsString({ each: true })
  tags!: string[];
}