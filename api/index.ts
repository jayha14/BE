import 'reflect-metadata';
import { NestExpressApplication } from '@nestjs/platform-express';
import { createApp } from '../src/create-app';

let cachedServer: ReturnType<
  NestExpressApplication['getHttpAdapter']['getInstance']
>;

export default async function handler(req: any, res: any) {
  if (!cachedServer) {
    const app = await createApp();
    cachedServer = app.getHttpAdapter().getInstance();
  }

  return cachedServer(req, res);
}
