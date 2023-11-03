import { Configuration } from '@momokado/configuration/dtos/configuration.dto';
import { createInjectionToken } from '@momokado/util/nestjs/tokens/injection-token.factory';
import { ConfigService } from '@nestjs/config';

/**
 * The configuration service.
 */
export type ConfigurationService = ConfigService<Configuration, true>;

/**
 * The token for the {@link ConfigurationService}.
 */
export const CONFIGURATION_SERVICE_TOKEN = createInjectionToken(
    'ConfigurationService',
);
