import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { registerRoutes } from '@/server/http/routes';
import { notFoundHandler } from '@/server/http/middlewares/not-found';
import { errorHandler } from '@/server/http/middlewares/error-handler';
import { appConfig } from '@/server/config/env';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(helmet()); // заголовки безопасностей
  
  // CORS — это механизм, который дает контролировать доступ
  // к API на веб странице по сети. То есть он сверяется с url сервером и опред.,
  // можно ли сделать соответствующий запрос
  app.use(
    cors({
      // динамический контроль источника
      origin(origin, callback) {
        if (!origin) { // обработка null-источников
          callback(null, true);
          return;
        }

        if (appConfig.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }

        callback(new Error('CORS_NOT_ALLOWED'));
      },
      credentials: true, // разрешает браузеру включать cookies/учетные данные в кросс-доменных запросах
    }),
  );
  app.use(express.json({ limit: '4mb' }));
  app.use(cookieParser()); // доступ к reg.coоkies
  app.use(morgan(appConfig.nodeEnv === 'production' ? 'combined' : 'dev')); // логирование

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  app.use('/v1', registerRoutes());
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
