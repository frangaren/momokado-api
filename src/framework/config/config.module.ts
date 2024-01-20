import { IConfig } from '@momokado/framework/config/config.protocol';
import { EnvironmentConfig } from '@momokado/framework/config/environment.config';
import { MultiConfig } from '@momokado/framework/config/multi.config';
import { Module } from '@nestjs/common';

/**
 * The configuration module.
 */
@Module({
    providers: [{ provide: IConfig, useFactory: createConfig }],
    exports: [IConfig],
})
export class ConfigModule {}

/**
 * Creates the configuration object.
 * @returns The configuration.
 */
export function createConfig(options?: CreateConfigOptions): IConfig {
    return new MultiConfig([new EnvironmentConfig({ silent: options?.silent })]);
}

/**
 * Configuration options for {@link createConfig}.
 */
export interface CreateConfigOptions {
    silent?: boolean;
}
