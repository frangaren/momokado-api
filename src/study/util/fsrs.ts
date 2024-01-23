import { FSRS, generatorParameters } from 'ts-fsrs';

/**
 * The parameters for FSRS.
 */
const params = generatorParameters();

/**
 * The FSRS instance.
 */
export const fsrs = new FSRS(params);
