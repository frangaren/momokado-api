import { createApp } from '@momokado/app';
import {
    CONFIGURATION_SERVICE_TOKEN,
    ConfigurationService,
} from '@momokado/configuration/services/configuration.service';

/**
 * Bootstraps the application.
 * @returns A promise that resolves when the application closes.
 */
async function bootstrap(): Promise<void> {
    const app = await createApp();

    const configService = app.get<ConfigurationService>(
        CONFIGURATION_SERVICE_TOKEN,
    );
    const port = configService.get<number>('port');

    await app.listen(port);
}

void bootstrap();
