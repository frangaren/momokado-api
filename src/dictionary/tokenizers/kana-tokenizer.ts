import { KanaToken } from '@momokado/dictionary/kana-tables/japanese-token';
import { Parser } from 'parsimmon';

/**
 * A Japanese tokenizer.
 */
export type KanaTokenizer = Parser<KanaToken[]>;
