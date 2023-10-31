import { EmptyQueueError } from '@momokado/util/collections/queue/queue';

describe('EmptyQueueError', () => {
    it("should have the message 'cannot dequeue or peek an empty queue'", () => {
        const expectedMessage = 'cannot dequeue or peek an empty queue';

        const error = new EmptyQueueError();

        expect(error.message).toBe(expectedMessage);
    });
});
