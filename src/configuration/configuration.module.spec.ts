import { ConfigurationModule } from '@momokado/configuration/configuration.module';
import { Configuration } from '@momokado/configuration/dtos/configuration.dto';
import { loadConfiguration } from '@momokado/configuration/load-configuration';
import { ConfigurationService } from '@momokado/configuration/services/configuration.service';
import { Test } from '@nestjs/testing';

jest.mock('@momokado/configuration/load-configuration');

describe('ConfigurationModule', () => {
    const CONFIG = {
        option1: 'value1',
        option2: 'value2',
        option3: 'value3',
    };

    const loadConfigurationMock = loadConfiguration as jest.MockedFn<
        typeof loadConfiguration
    >;

    beforeEach(() => {
        loadConfigurationMock.mockReturnValue(
            CONFIG as unknown as Configuration,
        );
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should export `ConfigurationService`', async () => {
        await expect(ConfigurationModule).toExport(ConfigurationService);
    });

    describe('ConfigurationModule.forRoot()', () => {
        it('should export `ConfigurationService`', async () => {
            await expect(ConfigurationModule.forRoot()).toExport(
                ConfigurationService,
            );
        });

        it('should call `loadConfiguration`', async () => {
            const module = await Test.createTestingModule({
                imports: [ConfigurationModule.forRoot()],
            }).compile();

            expect(loadConfiguration).toBeCalledWith();

            await module.close();
        });

        it('should load the configuration', async () => {
            const module = await Test.createTestingModule({
                imports: [ConfigurationModule.forRoot()],
            }).compile();

            const configurationService =
                module.get<ConfigurationService>(ConfigurationService);
            for (const [key, expectedValue] of Object.entries(CONFIG)) {
                // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
                const value = configurationService.get<string>(key as any);
                expect(value).toBe(expectedValue);
            }

            await module.close();
        });
    });
});
