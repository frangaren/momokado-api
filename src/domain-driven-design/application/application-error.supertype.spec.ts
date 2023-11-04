import { ApplicationError } from '@momokado/domain-driven-design/application/application-error.supertype';

describe('ApplicationError', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should be defined', () => {
        expect(ApplicationError).toBeDefined();
    });
});
