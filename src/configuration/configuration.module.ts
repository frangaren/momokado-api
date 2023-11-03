import { loadConfiguration } from '@momokado/configuration/load-configuration';
import { CONFIGURATION_SERVICE_TOKEN } from '@momokado/configuration/services/configuration.service';
import { DynamicModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

/**
 * The configuration module.
 */
@Module({
    imports: [ConfigModule],
    providers: [
        {
            provide: CONFIGURATION_SERVICE_TOKEN,
            useExisting: ConfigService,
        },
    ],
    exports: [CONFIGURATION_SERVICE_TOKEN],
})
export class ConfigurationModule {
    /**
     * Returns the configuration module for the root of the application.
     * @returns The configuration module for the root of the application.
     */
    public static forRoot(): DynamicModule {
        return {
            module: ConfigurationModule,
            global: false,
            imports: [
                ConfigModule.forRoot({
                    cache: true,
                    isGlobal: false,
                    ignoreEnvFile: true,
                    ignoreEnvVars: true,
                    load: [loadConfiguration],
                }),
            ],
            providers: [
                {
                    provide: CONFIGURATION_SERVICE_TOKEN,
                    useExisting: ConfigService,
                },
            ],
            exports: [CONFIGURATION_SERVICE_TOKEN],
        };
    }
}
