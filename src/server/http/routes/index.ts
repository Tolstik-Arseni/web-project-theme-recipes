import { Router } from 'express';
import { authRouter } from '@/server/http/routes/auth.routes';
import { profileRouter } from '@/server/http/routes/profile.routes';
import { recipesRouter } from '@/server/http/routes/recipes.routes';
import { directoriesRouter } from '@/server/http/routes/directories.routes';
import { adminRouter } from '@/server/http/routes/admin.routes';

export function registerRoutes() {
  const router = Router(); // создаем под-приложение тем самым групируем все пути под версией v1

  router.use('/auth', authRouter);
  router.use('/profile', profileRouter);
  router.use('/recipes', recipesRouter);
  router.use('/directories', directoriesRouter);
  router.use('/admin', adminRouter);

  return router;
}
