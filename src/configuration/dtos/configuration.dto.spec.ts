/* eslint-disable @typescript-eslint/no-dynamic-delete */

import { Configuration } from '@momokado/configuration/dtos/configuration.dto';
import { validateSyncDto } from '@test/utils/dto';
import clone from 'just-clone';

describe('Configuration', () => {
    const VALID_CONFIG: Record<string, unknown> = {
        port: 3001,
        database: {
            client: 'postgresql',
            name: 'momokado',
            user: 'momokado',
            password: 'password',
            pool: { min: 2, max: 10 },
            migrations: {
                tableName: 'database_migrations',
                directory: './database/migrations',
            },
            seeds: {
                directory: './database/seeds',
            },
        },
    };

    const validate = validateSyncDto(Configuration);

    let config: Record<string, unknown>;

    beforeEach(() => {
        config = clone(VALID_CONFIG);
    });

    describe('port', () => {
        it('should be a number', () => {
            config['port'] = 'not a number';

            expect(() => validate(config)).toThrow();
        });

        it('should be an integer', () => {
            config['port'] = 1.23;

            expect(() => validate(config)).toThrow();
        });

        it('should be greater or equal than 0', () => {
            config['port'] = -1;

            expect(() => validate(config)).toThrow();
        });

        it('should allow 0', () => {
            config['port'] = 0;

            expect(() => validate(config)).not.toThrow();
        });

        it('should be lower than 65,535', () => {
            config['port'] = 65_536;

            expect(() => validate(config)).toThrow();
        });

        it('should allow 65,535', () => {
            config['port'] = 65_535;

            expect(() => validate(config)).not.toThrow();
        });

        it('should be required', () => {
            delete config['port'];

            expect(() => validate(config)).toThrow();
        });
    });

    describe('database', () => {
        it('should be required', () => {
            delete config['database'];

            expect(() => validate(config)).toThrow();
        });
    });

    it('should validate if every condition is meet', () => {
        expect(() => validate(config)).not.toThrow();
    });
});
