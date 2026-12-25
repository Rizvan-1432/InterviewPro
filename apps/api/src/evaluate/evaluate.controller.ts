import { Body, Controller, Post, ServiceUnavailableException } from '@nestjs/common';
import { IsString, MaxLength, MinLength } from 'class-validator';

class EvaluateAnswerDto {
  @IsString()
  @MinLength(1)
  @MaxLength(4000)
  question!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(8000)
  reference!: string;

  @IsString()
  @MaxLength(4000)
  draft!: string;
}

type EvaluateResult = {
  score: number;
  covered: string[];
  missed: string[];
  followUp: string;
  source: 'ai';
};

@Controller()
export class EvaluateController {
  @Post('evaluate-answer')
  async evaluate(@Body() dto: EvaluateAnswerDto): Promise<EvaluateResult> {
    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey) {
      throw new ServiceUnavailableException('ИИ-проверка не настроена');
    }
    const base = (process.env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(/\/$/, '');
    const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Ты интервьюер. Сравни ответ кандидата с эталоном. Верни JSON: {"score":0-100,"covered":string[],"missed":string[],"followUp":string}. Пиши по-русски. followUp — один уточняющий вопрос.',
          },
          {
            role: 'user',
            content: `Вопрос: ${dto.question}\n\nЭталон: ${dto.reference}\n\nОтвет кандидата: ${dto.draft || '(пусто)'}`,
          },
        ],
      }),
    });
    if (!res.ok) {
      throw new ServiceUnavailableException('ИИ-проверка временно недоступна');
    }
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const raw = data.choices?.[0]?.message?.content ?? '{}';
    let parsed: Partial<EvaluateResult> = {};
    try {
      parsed = JSON.parse(raw) as Partial<EvaluateResult>;
    } catch {
      parsed = {};
    }
    return {
      score: Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0))),
      covered: Array.isArray(parsed.covered) ? parsed.covered.map(String).slice(0, 8) : [],
      missed: Array.isArray(parsed.missed) ? parsed.missed.map(String).slice(0, 8) : [],
      followUp: typeof parsed.followUp === 'string' && parsed.followUp.trim()
        ? parsed.followUp.trim()
        : 'Можете привести пример из практики?',
      source: 'ai',
    };
  }
}
