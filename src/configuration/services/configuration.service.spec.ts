import { CONFIGURATION_SERVICE_TOKEN } from '@momokado/configuration/services/configuration.service';

describe('CONFIGURATION_SERVICE_TOKEN', () => {
    it('should be defined', () => {
        expect(CONFIGURATION_SERVICE_TOKEN).toBeDefined();
    });
});
