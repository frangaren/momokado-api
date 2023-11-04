import { GuardError } from '@momokado/domain-driven-design/domain/value/guard-error.domain-error';

describe('GuardError', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should be defined', () => {
        expect(GuardError).toBeDefined();
    });
});
