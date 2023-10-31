/* eslint-disable @typescript-eslint/no-dynamic-delete */
import { SignUpRequest } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up-request.dto';
import { validateSyncDto } from '@test/utils/dto';
import clone from 'just-clone';

describe('SignUpRequest', () => {
    const VALID_DTO: Record<string, unknown> = {
        email: 'someone@test.momokado.com',
        password: '$95ydK\\:>70A',
    };

    const validate = validateSyncDto(SignUpRequest);

    let dto: Record<string, unknown>;

    beforeEach(() => {
        dto = clone(VALID_DTO);
    });

    describe('email', () => {
        it('should be required', () => {
            delete dto['email'];

            expect(() => validate(dto)).toThrow();
        });

        it('should be an email', () => {
            dto['email'] = 'this is not an email';

            expect(() => validate(dto)).toThrow();
        });
    });

    describe('password', () => {
        it('should be required', () => {
            delete dto['password'];

            expect(() => validate(dto)).toThrow();
        });

        it('should be an strong password', () => {
            dto['password'] = '1234';

            expect(() => validate(dto)).toThrow();
        });
    });

    it('should validate if every condition is met', () => {
        expect(() => validate(dto)).not.toThrow();
    });
});
