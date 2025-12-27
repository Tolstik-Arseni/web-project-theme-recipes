import type { CookieOptions, Response } from 'express';
import { Router } from 'express';
import { AuthService } from '@/modules/auth/application/services/auth.service';
import { AuthRepository } from '@/modules/auth/infrastructure/repositories/auth.repository';
import { success } from '@/server/http/responses/api-response';
import { unwrapResult } from '@/server/http/utils/result';
import { appConfig } from '@/server/config/env';
import { requireAuth } from '@/server/http/middlewares/auth-guard';

const authService = new AuthService(new AuthRepository());
const authRouter = Router();

const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax', // кука доступна только в пределах навигации сайта
  secure: appConfig.nodeEnv === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
};

authRouter.post('/register', async (req, res, next) => {
  try {
    const payload = unwrapResult(await authService.register(req.body), 400);

    setSessionCookie(res, payload.token);

    return success(res, payload, 201);
  } catch (error) {
    next(error);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const payload = unwrapResult(await authService.login(req.body), 401);

    setSessionCookie(res, payload.token);

    return success(res, payload);
  } catch (error) {
    next(error);
  }
});

authRouter.post('/logout', requireAuth, async (req, res, next) => {
  try {
    const token = req.cookies?.[appConfig.sessionCookieName];

    // await authService.logout(token ?? '');

    res.clearCookie(appConfig.sessionCookieName, { path: '/' });
    
    return success(res, { loggedOut: true });
  } catch (error) {
    next(error);
  }
});

function setSessionCookie(res: Response, token: string) {
  res.cookie(appConfig.sessionCookieName, token, cookieOptions);
}

export { authRouter };
