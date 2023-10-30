/* eslint-disable @typescript-eslint/no-dynamic-delete */

import { PoolConfiguration } from '@momokado/configuration/dtos/database/pool-configuration.dto';
import { validateSyncDto } from '@test/utils/dto';
import clone from 'just-clone';

describe('PoolConfiguration', () => {
    const VALID_CONFIG: Record<string, unknown> = {
        min: 2,
        max: 10,
    };

    const validate = validateSyncDto(PoolConfiguration);

    let config: Record<string, unknown>;

    beforeEach(() => {
        config = clone(VALID_CONFIG);
    });

    describe('min', () => {
        it('should be required', () => {
            delete config['min'];

            expect(() => validate(config)).toThrow();
        });

        it('should be a number', () => {
            config['min'] = 'not a number';

            expect(() => validate(config)).toThrow();
        });

        it('should be an integer', () => {
            config['min'] = 1.23;

            expect(() => validate(config)).toThrow();
        });

        it('should be greater or equal than 0', () => {
            config['min'] = -1;

            expect(() => validate(config)).toThrow();
        });

        it('should allow 0', () => {
            config['min'] = 0;

            expect(() => validate(config)).not.toThrow();
        });
    });

    describe('max', () => {
        it('should be required', () => {
            delete config['max'];

            expect(() => validate(config)).toThrow();
        });

        it('should be a number', () => {
            config['max'] = 'not a number';

            expect(() => validate(config)).toThrow();
        });

        it('should be an integer', () => {
            config['max'] = 1.23;

            expect(() => validate(config)).toThrow();
        });

        it('should be greater or equal than 1', () => {
            config['max'] = 0;

            expect(() => validate(config)).toThrow();
        });

        it('should allow 1', () => {
            config['max'] = 1;

            expect(() => validate(config)).not.toThrow();
        });
    });

    it('should validate if every condition is meet', () => {
        expect(() => validate(config)).not.toThrow();
    });
});
