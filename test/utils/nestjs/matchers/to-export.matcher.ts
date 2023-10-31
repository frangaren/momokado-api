import { Test } from '@nestjs/testing';
import { MatcherFunction } from 'expect';
import {
    MatcherHintOptions,
    matcherHint,
    printDiffOrStringify,
    printExpected,
    printReceived,
} from 'jest-matcher-utils';

const toExport: MatcherFunction<
    [expectedToken: unknown, expectedValue: unknown]
> = async function (receivedModule, expectedToken, expectedValue) {
    const matcherName = 'toExport';
    const options: MatcherHintOptions = {
        isNot: this.isNot,
        promise: this.promise,
    };

    const module = await Test.createTestingModule({
        imports: [receivedModule as any],
    }).compile();

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument
    const receivedValue = module.get(expectedToken as any);

    await module.close();

    const isProvided = receivedValue !== undefined;
    const isValue =
        expectedValue === undefined ||
        this.equals(receivedValue, expectedValue, this.customTesters, true);
    const pass = isProvided && isValue;

    let message;
    if (pass) {
        if (expectedValue === undefined) {
            message = () =>
                matcherHint(matcherName, undefined, undefined, options) +
                '\n\n' +
                `Expected: ${printExpected(
                    expectedToken,
                )} not to be provided in ${printReceived(receivedModule)}\n` +
                `Received: ${printReceived(receivedValue)}\n`;
        } else {
            message = () =>
                matcherHint(matcherName, undefined, undefined, options) +
                '\n\n' +
                `Expected: not ${printExpected(expectedValue)}\n` +
                `Received: ${printReceived(receivedValue)}\n`;
        }
    } else {
        if (expectedValue === undefined) {
            message = () =>
                matcherHint(matcherName, undefined, undefined, options) +
                '\n\n' +
                `Expected: ${printExpected(
                    expectedToken,
                )} to be provided in ${printReceived(receivedModule)}\n`;
        } else {
            message = () =>
                matcherHint(matcherName, undefined, undefined, options) +
                '\n\n' +
                printDiffOrStringify(
                    expectedValue,
                    receivedValue,
                    'Expected',
                    'Received',
                    this.expand !== false,
                );
        }
    }

    return { message, pass };
};

expect.extend({ toExport });
