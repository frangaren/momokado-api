import { AppModule } from '@momokado/app.module';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

/**
 * Creates the NestJS application.
 * @returns A promise of a NestJS application.
 */
export async function createApp(): Promise<INestApplication> {
    const app = await NestFactory.create(AppModule);
    configureApp(app);
    return app;
}

/**
 * Configures a NestJS application.
 * @param app A NestJS application.
 */
export function configureApp(app: INestApplication): void {
    app.useGlobalPipes(new ValidationPipe());
}
