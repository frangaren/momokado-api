import { Value } from '@momokado/domain-driven-design/domain/value/value.supertype';

describe('Value', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should be defined', () => {
        expect(Value).toBeDefined();
    });
});
