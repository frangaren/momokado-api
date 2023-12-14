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
function createConfig(): IConfig {
    return new MultiConfig([new EnvironmentConfig()]);
}
