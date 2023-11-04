import { Configuration } from '@momokado/configuration/dtos/configuration.dto';
import { validateConfiguration } from '@momokado/configuration/validate-configuration';
import { plainToInstance } from 'class-transformer';
import { ValidationError, validateSync } from 'class-validator';

jest.mock('class-transformer', () => {
    const original: object = jest.requireActual('class-transformer');
    return {
        __esModule: true,
        ...original,
        plainToInstance: jest.fn(),
    };
});

jest.mock('class-validator', () => {
    const original: object = jest.requireActual('class-validator');
    return {
        __esModule: true,
        ...original,
        validateSync: jest.fn(),
    };
});

describe('validateConfiguration(plainConfig)', () => {
    const CONFIG: Record<string, unknown> = {};

    const PLAIN_TO_INSTANCE_RETURN = Symbol('plainToInstance return');

    const plainToInstanceMock = plainToInstance as jest.MockedFn<
        typeof plainToInstance
    >;

    const validateSyncMock = validateSync as unknown as jest.MockedFn<
        typeof validateSync
    >;

    beforeEach(() => {
        plainToInstanceMock.mockReturnValue(PLAIN_TO_INSTANCE_RETURN);
        validateSyncMock.mockReturnValue([]);
    });

    afterEach(() => {
        plainToInstanceMock.mockReset();
        validateSyncMock.mockReset();

        jest.restoreAllMocks();
    });

    it('should call `plainToInstance` with `plainConfig`', () => {
        validateConfiguration(CONFIG);

        expect(plainToInstance).toBeCalledWith(Configuration, CONFIG);
    });

    it('should call `validateSync` with the result of `plainToInstance` and options', () => {
        const VALIDATE_OPTIONS = {
            skipMissingProperties: false,
            forbidNonWhitelisted: true,
        };

        validateConfiguration(CONFIG);

        expect(validateSync).toBeCalledWith(
            PLAIN_TO_INSTANCE_RETURN,
            VALIDATE_OPTIONS,
        );
    });

    it('should return the value returned by `plainToInstance`', () => {
        const returnValue = validateConfiguration(CONFIG);

        expect(returnValue).toBe(PLAIN_TO_INSTANCE_RETURN);
    });

    it('should throw if `validateSync` returns some error', () => {
        const errors = [new ValidationError()];

        validateSyncMock.mockReturnValue(errors);

        expect(() => validateConfiguration(CONFIG)).toThrow();
    });
});
