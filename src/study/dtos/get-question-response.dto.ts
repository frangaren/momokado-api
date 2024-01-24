import { QuestionDto } from '@momokado/study/dtos/question.dto';

/**
 * The response to a get questions request.
 */
export interface GetQuestionsResponse {
    /**
     * The list of questions.
     */
    questions: QuestionDto[];
}
