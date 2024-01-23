import { Account } from '@momokado/auth/models/account.model';
import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { Word } from '@momokado/dictionary/models/word.model';
import { AbstractRepository } from '@momokado/framework/scaffold/abstract.repository';
import { EntityNotFoundError, IRepository, IRepositoryOptions } from '@momokado/framework/scaffold/repository.protocol';
import { ConceptType } from '@momokado/study/dtos/concept-type.dto';
import { KanjiLearningState } from '@momokado/study/models/kanji-learning-state';
import { LearningState } from '@momokado/study/models/learning-state';
import { WordLearningState } from '@momokado/study/models/word-learning-state';
import { Injectable } from '@nestjs/common';
import { ModelCtor } from 'sequelize-typescript';

/**
 * The repository for learning states.
 */
export interface ILearningStateRepository extends IRepository<LearningState> {
    /**
     * Gets a learning state by concept and student.
     * @param ownerId The id of the student.
     * @param conceptType The concept type.
     * @param conceptId The id of the concept.
     * @param options The learning state for that concept and that owner id.
     */
    getByStudentAndConcept(
        studentId: number,
        conceptType: ConceptType,
        conceptId: number,
        options?: IRepositoryOptions,
    ): Promise<LearningState | null>;

    /**
     * Finds a learning state by deck and student.
     * @param ownerId The id of the student.
     * @param deckId The concept type.
     * @param options The learning state for that concept and that owner id.
     */
    //getByStudentAndDeck(studentId: number, deckId: number, options?: IRepositoryOptions): Promise<LearningState>;
}

export const ILearningStateRepository = Symbol('ILearningStateRepository');

/**
 * Models for learning states by concept type.
 */
const LEARNING_STATE_MODEL_BY_CONCEPT_TYPE: Record<ConceptType, ModelCtor<LearningState>> = {
    [ConceptType.KANJI]: KanjiLearningState,
    [ConceptType.WORD]: WordLearningState,
};

/**
 * Models f by concept type.
 */
const MODEL_BY_CONCEPT_TYPE: Record<ConceptType, ModelCtor> = {
    [ConceptType.KANJI]: Kanji,
    [ConceptType.WORD]: Word,
};

/**
 * Factories for learning states by concept types.
 */
const LEARNING_STATE_FACTORY_BY_CONCEPT_TYPE: Record<
    ConceptType,
    (studentId: number, conceptId: number) => LearningState
> = {
    [ConceptType.KANJI]: KanjiLearningState.emptyFor.bind(KanjiLearningState),
    [ConceptType.WORD]: WordLearningState.emptyFor.bind(WordLearningState),
};

/**
 * The implementation of a repository for learning states.
 */
@Injectable()
export class LearningStateRepository extends AbstractRepository<LearningState> implements ILearningStateRepository {
    public async getByStudentAndConcept(
        studentId: number,
        conceptType: ConceptType,
        conceptId: number,
        options?: IRepositoryOptions,
    ): Promise<LearningState | null> {
        const sequelizeOptions = this.getSequelizeOptions(options);

        const learningModelType = LEARNING_STATE_MODEL_BY_CONCEPT_TYPE[conceptType];
        const entity = await learningModelType.findOne({
            where: {
                studentId,
                conceptId,
            },
            ...sequelizeOptions,
        });
        if (entity) return entity;

        const conceptModelType = MODEL_BY_CONCEPT_TYPE[conceptType];
        const conceptPromise = conceptModelType.findByPk(conceptId, sequelizeOptions);
        const studentPromise = Account.findByPk(studentId);
        const [concept, student] = await Promise.all([conceptPromise, studentPromise]);
        if (!student || !concept) {
            return null;
        }

        const factory = LEARNING_STATE_FACTORY_BY_CONCEPT_TYPE[conceptType];
        const newEntity = factory(studentId, conceptId);
        newEntity.id = await this.save(newEntity, options);
        return newEntity;
    }

    public override async get(id: number, options?: IRepositoryOptions | undefined): Promise<LearningState> {
        const sequelizeOptions = this.getSequelizeOptions(options);

        const models = Object.values(LEARNING_STATE_MODEL_BY_CONCEPT_TYPE);
        const results = await Promise.all(models.map(model => model.findByPk(id, sequelizeOptions)));

        const entity = results.find(result => !!result);
        if (!entity) {
            throw new EntityNotFoundError('learning state', id);
        }

        return entity;
    }

    public override async save(entity: LearningState, options?: IRepositoryOptions | undefined): Promise<number> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const savedEntity = await entity.save(sequelizeOptions);
        return savedEntity.id;
    }
}
