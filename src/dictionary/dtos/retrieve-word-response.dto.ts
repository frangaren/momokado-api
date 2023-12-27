/**
 * The response to a retrieve word request.
 */
export interface RetrieveWordResponse {
    id: number;
    word: string;
    meanings: string[];
}
