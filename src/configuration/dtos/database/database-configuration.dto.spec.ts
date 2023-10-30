/* eslint-disable @typescript-eslint/no-dynamic-delete */

import { DatabaseConfiguration } from '@momokado/configuration/dtos/database/database-configuration.dto';
import { validateSyncDto } from '@test/utils/dto';
import clone from 'just-clone';

describe('DatabaseConfiguration', () => {
    const VALID_CONFIG: Record<string, unknown> = {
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
    };

    const validate = validateSyncDto(DatabaseConfiguration);

    let config: Record<string, unknown>;

    beforeEach(() => {
        config = clone(VALID_CONFIG);
    });

    describe('client', () => {
        it('should be required', () => {
            delete config['client'];

            expect(() => validate(config)).toThrow();
        });

        it('should be a string', () => {
            config['client'] = 1234;

            expect(() => validate(config)).toThrow();
        });

        it('should not be an empty string', () => {
            config['client'] = '';

            expect(() => validate(config)).toThrow();
        });
    });

    describe('name', () => {
        it('should be required', () => {
            delete config['name'];

            expect(() => validate(config)).toThrow();
        });

        it('should be a string', () => {
            config['name'] = 1234;

            expect(() => validate(config)).toThrow();
        });

        it('should not be an empty string', () => {
            config['name'] = '';

            expect(() => validate(config)).toThrow();
        });
    });

    describe('user', () => {
        it('should be required', () => {
            delete config['user'];

            expect(() => validate(config)).toThrow();
        });

        it('should be a string', () => {
            config['user'] = 1234;

            expect(() => validate(config)).toThrow();
        });

        it('should not be an empty string', () => {
            config['user'] = '';

            expect(() => validate(config)).toThrow();
        });
    });

    describe('password', () => {
        it('should be required', () => {
            delete config['password'];

            expect(() => validate(config)).toThrow();
        });

        it('should be a string', () => {
            config['password'] = 1234;

            expect(() => validate(config)).toThrow();
        });

        it('should not be an empty string', () => {
            config['password'] = '';

            expect(() => validate(config)).toThrow();
        });
    });

    describe('host', () => {
        it('should allow localhost', () => {
            config['host'] = 'localhost';

            expect(() => validate(config)).not.toThrow();
        });

        it('should allow IPs', () => {
            config['host'] = '192.168.1.123';

            expect(() => validate(config)).not.toThrow();
        });

        it('should allow domains', () => {
            config['host'] = 'db.momokado.com';

            expect(() => validate(config)).not.toThrow();
        });

        it('should not allow invalid IPs or domains', () => {
            config['host'] = '#invalid@value$';

            expect(() => validate(config)).toThrow();
        });

        it('should be optional', () => {
            delete config['host'];

            expect(() => validate(config)).not.toThrow();
        });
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

        it('should be optional', () => {
            delete config['port'];

            expect(() => validate(config)).not.toThrow();
        });
    });

    describe('pool', () => {
        it('should be required', () => {
            delete config['pool'];

            expect(() => validate(config)).toThrow();
        });
    });

    describe('migrations', () => {
        it('should be required', () => {
            delete config['migrations'];

            expect(() => validate(config)).toThrow();
        });
    });

    describe('seeds', () => {
        it('should be required', () => {
            delete config['seeds'];

            expect(() => validate(config)).toThrow();
        });
    });

    describe('debug', () => {
        it('should be a boolean', () => {
            config['debug'] = 'true';

            expect(() => validate(config)).toThrow();
        });

        it('should be optional', () => {
            delete config['debug'];

            expect(() => validate(config)).not.toThrow();
        });
    });

    it('should validate if every condition is meet', () => {
        expect(() => validate(config)).not.toThrow();
    });
});
