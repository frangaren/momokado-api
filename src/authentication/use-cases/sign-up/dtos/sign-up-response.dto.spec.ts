import { SignUpResponse } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up-response.dto';

describe('SignUpResponseDto', () => {
    describe('constructor(id, email)', () => {
        it('should create a `SignUpResponseDto` instance with id and email', () => {
            const id = '56b89d89-6056-4ec8-a823-c2054000bdc7';
            const email = 'someone@test.momokado.com';

            const dto = new SignUpResponse(id, email);

            expect(dto.id).toBe(id);
            expect(dto.email).toBe(email);
        });
    });
});
