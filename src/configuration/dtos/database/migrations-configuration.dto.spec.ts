/* eslint-disable @typescript-eslint/no-dynamic-delete */

import { MigrationsConfiguration } from '@momokado/configuration/dtos/database/migrations-configuration.dto';
import { validateSyncDto } from '@test/utils/dto';
import clone from 'just-clone';

describe('MigrationsConfiguration', () => {
    const VALID_CONFIG: Record<string, unknown> = {
        tableName: 'database_migrations',
        directory: './database/migrations',
    };

    const validate = validateSyncDto(MigrationsConfiguration);

    let config: Record<string, unknown>;

    beforeEach(() => {
        config = clone(VALID_CONFIG);
    });

    describe('tableName', () => {
        it('should be required', () => {
            delete config['tableName'];

            expect(() => validate(config)).toThrow();
        });

        it('should be a string', () => {
            config['tableName'] = 1234;

            expect(() => validate(config)).toThrow();
        });

        it('should not be an empty string', () => {
            config['tableName'] = '';

            expect(() => validate(config)).toThrow();
        });
    });

    describe('directory', () => {
        it('should be required', () => {
            delete config['directory'];

            expect(() => validate(config)).toThrow();
        });

        it('should be a string', () => {
            config['directory'] = 1234;

            expect(() => validate(config)).toThrow();
        });

        it('should not be an empty string', () => {
            config['directory'] = '';

            expect(() => validate(config)).toThrow();
        });
    });

    it('should validate if every condition is meet', () => {
        expect(() => validate(config)).not.toThrow();
    });
});
