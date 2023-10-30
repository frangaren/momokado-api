import { Configuration } from '@momokado/configuration/dtos/configuration.dto';
import { ConfigService } from '@nestjs/config';

/**
 * The configuration service.
 */
export type ConfigurationService = ConfigService<Configuration, true>;
export const ConfigurationService = Symbol('ConfigurationService');
