import { createInjectionToken } from '@momokado/util/nestjs/tokens/injection-token.factory';

describe('createToken(description)', () => {
    it('should return an unique symbol', () => {
        const tokenA = createInjectionToken('Token A');
        const tokenB = createInjectionToken('Token B');

        expect(tokenA).not.toBe(tokenB);
    });

    it('should create a token with `description`', () => {
        const description = 'description';
        const token = createInjectionToken(description);

        expect((token as symbol).description).toBe(description);
    });
});
