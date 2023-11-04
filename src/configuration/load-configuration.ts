import { Configuration } from '@momokado/configuration/dtos/configuration.dto';
import { validateConfiguration } from '@momokado/configuration/validate-configuration';
import { readFileSync } from 'fs';
import path from 'path';

/**
 * The suffix of the configuration file.
 */
const CONFIG_FILE_SUFFIX = '.config.json';

/**
 * Loads the configuration of the application.
 * @returns The configuration.
 */
export function loadConfiguration(): Configuration {
    const environment = (
        process.env['NODE_ENV'] ?? 'development'
    ).toLowerCase();

    const configFile = environment + CONFIG_FILE_SUFFIX;
    const configPath = path.join(process.cwd(), configFile);

    const configBuffer = readFileSync(configPath, 'utf8');
    const configString = configBuffer.toString();
    const config = JSON.parse(configString) as object;

    const validatedConfig = validateConfiguration(config);

    return validatedConfig;
}
