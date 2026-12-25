import { IsArray, IsIn, IsOptional, IsString, Matches, MinLength } from 'class-validator';
import { ALLOWED_CATEGORIES, ALLOWED_DIFFICULTIES } from '../allowed-catalog';

export class UpdateQuestionDto {
  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9][a-z0-9-]{1,80}$/i)
  id?: string;

  @IsOptional()
  @IsIn(ALLOWED_CATEGORIES)
  category?: (typeof ALLOWED_CATEGORIES)[number];

  @IsOptional()
  @IsString()
  subcategory?: string;

  @IsOptional()
  @IsString()
  framework?: string;

  @IsOptional()
  @IsIn(ALLOWED_DIFFICULTIES)
  difficulty?: (typeof ALLOWED_DIFFICULTIES)[number];

  @IsOptional()
  @IsString()
  @MinLength(3)
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  answer?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}