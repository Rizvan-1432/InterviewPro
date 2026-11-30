import { IsArray, IsIn, IsOptional, IsString, Matches, MinLength } from 'class-validator';

const DIFFICULTIES = ['junior', 'middle', 'senior'] as const;

export class CreateQuestionDto {
  @IsString()
  @Matches(/^[a-z0-9][a-z0-9-]{1,80}$/i)
  id!: string;

  @IsString()
  @MinLength(2)
  category!: string;

  @IsOptional()
  @IsString()
  subcategory?: string;

  @IsOptional()
  @IsString()
  framework?: string;

  @IsIn(DIFFICULTIES)
  difficulty!: (typeof DIFFICULTIES)[number];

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