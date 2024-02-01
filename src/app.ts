import 'reflect-metadata';

import { LoggingInterceptor } from '@algoan/nestjs-logging-interceptor';
import { AppModule } from '@momokado/app.module';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';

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
    app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

    app.use(cookieParser());

    app.setGlobalPrefix('api');
    app.enableVersioning({
        type: VersioningType.URI,
        prefix: false,
    });

    app.useGlobalPipes(new ValidationPipe({ transform: true }));

    app.useGlobalInterceptors(new LoggingInterceptor());

    app.enableCors({
        origin: [/https?:\/\/localhost:[\d]+/, /https?:\/\/192.168.1.142:[\d]+/, /https?:\/\/momokado.com/],
        credentials: true,
    });
}
