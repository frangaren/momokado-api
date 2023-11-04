import { InjectionToken } from '@nestjs/common';

declare global {
    namespace jest {
        interface Matchers<R> {
            toExport(token: InjectionToken, value?: unknown): Promise<R>;
        }
    }
}
