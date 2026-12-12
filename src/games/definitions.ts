import type { GameId } from '../core/types';
import { bingo } from './bingo';
import { cerita } from './cerita';
import { emoji } from './emoji';
import { kuis } from './kuis';
import { peragakan } from './peragakan';
import { siapakahAku } from './siapakah-aku';
import type { AnyGame } from './types';

/** Game yang sudah dibangun. Game lain masih memakai layar sementara (GameStub). */
export const DEFINITIONS: Partial<Record<GameId, AnyGame>> = { kuis, peragakan, 'siapakah-aku': siapakahAku, emoji, cerita, bingo };
