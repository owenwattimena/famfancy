import type { GameId } from '../core/types';
import { bingo } from './bingo';
import { cerita } from './cerita';
import { emoji } from './emoji';
import { gambar } from './gambar';
import { kuis } from './kuis';
import { peragakan } from './peragakan';
import { siapakahAku } from './siapakah-aku';
import type { AnyGame } from './types';

/** Ketujuh game (mode Satu HP). */
export const DEFINITIONS: Record<GameId, AnyGame> = { kuis, peragakan, 'siapakah-aku': siapakahAku, emoji, cerita, bingo, gambar };
