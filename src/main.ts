/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import 'reflect-metadata';

import { createApp } from '@momokado/app';
import { IConfig } from '@momokado/framework/config/config.protocol';

/**
 * Bootstraps the application.
 * @returns A promise that resolves when the application closes.
 */
async function bootstrap(): Promise<void> {
    const app = await createApp();

    const config = app.get<IConfig>(IConfig);
    const port = config.momokado.api.port;

    await app.listen(port, '0.0.0.0');
}

void bootstrap();
