import { NestFactory } from '@nestjs/core';
import { SeedersModule } from './seeders.module';
import { SeedersService } from './seeders.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(SeedersModule, {
    logger: ['log', 'error', 'warn'],
  });

  try {
    await app.get(SeedersService).run();
    await app.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    await app.close();
    process.exit(1);
  }
}

bootstrap();
