import 'dotenv/config';
import { createApp } from '@/server/app';
import { appConfig } from '@/server/config/env';

const app = createApp();

app.listen(appConfig.port, () => {
  console.log(`Recipe Hub is running on http://localhost:${appConfig.port}`);
});
