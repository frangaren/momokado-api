import { DomainError } from '@momokado/domain-driven-design/domain/domain-error.supertype';

describe('DomainError', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should be defined', () => {
        expect(DomainError).toBeDefined();
    });
});
