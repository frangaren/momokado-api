import { Configuration } from '@momokado/configuration/dtos/configuration.dto';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';

/**
 * Validates the configuration of the application.
 * @param plainConfig The configuration of the application as a plain JavaScript
 * object.
 * @returns The configuration of the application as a {@link Configuration}
 * object.
 */
export function validateConfiguration(plainConfig: object): Configuration {
    const config = plainToInstance(Configuration, plainConfig);

    const errors = validateSync(config, {
        skipMissingProperties: false,
        forbidNonWhitelisted: true,
    });
    if (errors.length > 0) {
        throw new Error(errors.toString());
    }

    return config;
}
