import { loadConfiguration } from '@momokado/configuration/load-configuration';
import { ConfigurationService } from '@momokado/configuration/services/configuration.service';
import { DynamicModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

/**
 * The configuration module.
 */
@Module({
    imports: [ConfigModule],
    providers: [
        {
            provide: ConfigurationService,
            useExisting: ConfigService,
        },
    ],
    exports: [ConfigurationService],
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
                    provide: ConfigurationService,
                    useExisting: ConfigService,
                },
            ],
            exports: [ConfigurationService],
        };
    }
}
