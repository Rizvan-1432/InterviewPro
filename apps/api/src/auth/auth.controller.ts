import { Body, Controller, Get, Post, Query, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { CurrentUser } from './current-user.decorator';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import {
  allowedFrontendRedirect,
  fetchGithubProfile,
  fetchGoogleProfile,
  githubAuthUrl,
  googleAuthUrl,
  oauthConfigured,
  readOAuthState,
  signOAuthState,
} from './oauth';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: { userId: string }) {
    return this.auth.me(user.userId);
  }

  @Get('providers')
  providers() {
    return {
      google: oauthConfigured('google'),
      github: oauthConfigured('github'),
    };
  }

  @Get('google')
  googleStart(@Query('redirect') redirect: string | undefined, @Res() res: Response) {
    if (!oauthConfigured('google')) {
      return res.status(503).json({ message: 'Вход через Google пока не настроен на сервере' });
    }
    const state = signOAuthState(allowedFrontendRedirect(redirect));
    return res.redirect(googleAuthUrl(state));
  }

  @Get('github')
  githubStart(@Query('redirect') redirect: string | undefined, @Res() res: Response) {
    if (!oauthConfigured('github')) {
      return res.status(503).json({ message: 'Вход через GitHub пока не настроен на сервере' });
    }
    const state = signOAuthState(allowedFrontendRedirect(redirect));
    return res.redirect(githubAuthUrl(state));
  }

  @Get('google/callback')
  async googleCallback(
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Res() res: Response,
  ) {
    return this.finishOAuth('google', code, state, res);
  }

  @Get('github/callback')
  async githubCallback(
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Res() res: Response,
  ) {
    return this.finishOAuth('github', code, state, res);
  }

  private async finishOAuth(
    provider: 'google' | 'github',
    code: string | undefined,
    state: string | undefined,
    res: Response,
  ) {
    const redirect = readOAuthState(state) ?? allowedFrontendRedirect(undefined);
    try {
      if (!code) throw new Error('Провайдер не вернул код авторизации');
      const profile = provider === 'google' ? await fetchGoogleProfile(code) : await fetchGithubProfile(code);
      const session = await this.auth.loginWithOAuth(profile);
      const target = new URL(redirect);
      target.hash = `oauth_token=${encodeURIComponent(session.token)}`;
      return res.redirect(target.toString());
    } catch (e) {
      const target = new URL(redirect);
      const message = e instanceof Error ? e.message : 'Не удалось войти через внешний сервис';
      target.searchParams.set('oauth_error', message);
      return res.redirect(target.toString());
    }
  }
}
