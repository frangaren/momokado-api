import { DATABASE_CONNECTION_TOKEN } from '@momokado/persistence/database/database-connection';

describe('DATABASE_CONNECTION_TOKEN', () => {
    it('should be defined', () => {
        expect(DATABASE_CONNECTION_TOKEN).toBeDefined();
    });
});
