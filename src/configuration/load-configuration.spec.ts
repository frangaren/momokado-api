/* eslint-disable @typescript-eslint/no-dynamic-delete */
import { Configuration } from '@momokado/configuration/dtos/configuration.dto';
import { loadConfiguration } from '@momokado/configuration/load-configuration';
import { validateConfiguration } from '@momokado/configuration/validate-configuration';
import { readFileSync } from 'fs';
import path from 'path';

jest.mock('fs');
jest.mock('@momokado/configuration/validate-configuration');

describe('loadConfiguration()', () => {
    const PREVIOUS_NODE_ENV = process.env['NODE_ENV'];

    const CONFIG_STRING = '{ "key": "value" }';
    const CONFIG_BUFFER = Buffer.from(CONFIG_STRING, 'utf8');
    const CWD = process.cwd();

    const JSON_PARSE_RETURN = Symbol('JSON.parse return');
    const VALIDATE_CONFIGURATION_RETURN = Symbol(
        'validateConfiguration return',
    );

    const readFileSyncMock = readFileSync as jest.MockedFn<typeof readFileSync>;
    const validateConfigurationMock = validateConfiguration as jest.MockedFn<
        typeof validateConfiguration
    >;

    beforeEach(() => {
        readFileSyncMock.mockReturnValue(CONFIG_BUFFER);
        validateConfigurationMock.mockReturnValue(
            VALIDATE_CONFIGURATION_RETURN as unknown as Configuration,
        );

        jest.spyOn(JSON, 'parse').mockReturnValue(JSON_PARSE_RETURN);
    });

    afterEach(() => {
        readFileSyncMock.mockReset();
        validateConfigurationMock.mockReset();

        jest.restoreAllMocks();

        if (PREVIOUS_NODE_ENV === undefined) {
            delete process.env['NODE_ENV'];
        } else {
            process.env['NODE_ENV'] = PREVIOUS_NODE_ENV;
        }
    });

    it("should call `readFileSync` with `${CWD}/${NODE_ENV}.config.json` and 'utf8'", () => {
        const environment = 'production';
        process.env['NODE_ENV'] = environment;

        loadConfiguration();

        const configPath = path.join(CWD, `${environment}.config.json`);

        expect(readFileSync).toBeCalledWith(configPath, 'utf8');
    });

    it('should load development configuration when `NODE_ENV` is undefined', () => {
        delete process.env['NODE_ENV'];

        loadConfiguration();

        const configPath = path.join(CWD, `development.config.json`);

        expect(readFileSync).toBeCalledWith(configPath, 'utf8');
    });

    it('should call `JSON.parse` with buffer returned by `readFileSync` as an UTF-8 string', () => {
        loadConfiguration();

        expect(JSON.parse).toBeCalledWith(CONFIG_STRING);
    });

    it('should call `validateConfiguration` with the output of `JSON.parse`', () => {
        loadConfiguration();

        expect(validateConfiguration).toBeCalledWith(JSON_PARSE_RETURN);
    });

    it('should return the value returned by `validateConfiguration`', () => {
        const returnValue = loadConfiguration();

        expect(returnValue).toBe(VALIDATE_CONFIGURATION_RETURN);
    });
});
