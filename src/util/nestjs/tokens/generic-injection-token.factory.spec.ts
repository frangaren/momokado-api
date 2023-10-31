import { createGenericInjectionToken } from '@momokado/util/nestjs/tokens/generic-injection-token.factory';

describe('createGenericProviderToken(descriptionFactory)', () => {
    it('should generate a unique token for each set of parameters', () => {
        const Token = createGenericInjectionToken<[string, string]>();

        const token1 = Token('a', 'b');
        const token2 = Token('b', 'c');

        expect(token1).not.toBe(token2);
    });

    it('should return the same token for the same set of parameters', () => {
        const Token = createGenericInjectionToken<[string, string]>();

        const token1 = Token('a', 'b');
        const token2 = Token('a', 'b');

        expect(token1).toBe(token2);
    });

    it('should call the `descriptionFactory` with the parameters provided', () => {
        const descriptionFactory = jest.fn().mockReturnValue('description');
        const Token =
            createGenericInjectionToken<[string, string]>(descriptionFactory);

        Token('a', 'b');

        expect(descriptionFactory).toBeCalledWith('a', 'b');
    });
});
