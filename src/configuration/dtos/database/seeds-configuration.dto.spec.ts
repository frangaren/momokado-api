/* eslint-disable @typescript-eslint/no-dynamic-delete */

import { SeedsConfiguration } from '@momokado/configuration/dtos/database/seeds-configuration.dto';
import { validateSyncDto } from '@test/utils/dto';
import clone from 'just-clone';

describe('SeedsConfiguration', () => {
    const VALID_CONFIG: Record<string, unknown> = {
        directory: './database/seeds',
    };

    const validate = validateSyncDto(SeedsConfiguration);

    let config: Record<string, unknown>;

    beforeEach(() => {
        config = clone(VALID_CONFIG);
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
