import 'reflect-metadata';

import { AppModule } from '@momokado/app.module';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { Logger, LoggerErrorInterceptor } from 'nestjs-pino';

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
    app.useLogger(app.get(Logger));

    app.use(cookieParser());

    app.setGlobalPrefix('api');
    app.enableVersioning({
        type: VersioningType.URI,
        prefix: false,
    });

    app.useGlobalPipes(new ValidationPipe({ transform: true }));

    app.useGlobalInterceptors(new LoggerErrorInterceptor());
}
