import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import type { LoginDto } from './dto/login.dto';
import type { RegisterDto } from './dto/register.dto';
import type { JwtPayload } from './jwt-auth.guard';

export type UserPublic = {
  id: string;
  email: string;
  displayName: string;
};

const SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  private toPublic(user: { id: string; email: string; displayName: string }): UserPublic {
    return { id: user.id, email: user.email, displayName: user.displayName };
  }

  private signToken(user: { id: string; email: string }): string {
    const payload: JwtPayload = { sub: user.id, email: user.email };
    return this.jwt.sign(payload);
  }

  async register(dto: RegisterDto): Promise<{ token: string; user: UserPublic }> {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('Этот email уже зарегистрирован');
    }
    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);
    const displayName = dto.displayName?.trim() || 'Ученик';
    const user = await this.prisma.user.create({
      data: { email, passwordHash, displayName },
    });
    return { token: this.signToken(user), user: this.toPublic(user) };
  }

  async login(dto: LoginDto): Promise<{ token: string; user: UserPublic }> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Неверный email или пароль');
    }
    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('Неверный email или пароль');
    }
    return { token: this.signToken(user), user: this.toPublic(user) };
  }

  async me(userId: string): Promise<UserPublic> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('Пользователь не найден');
    return this.toPublic(user);
  }
}