import type { GameId } from '../core/types';
import { kuis } from './kuis';
import type { AnyGame } from './types';

/** Game yang sudah dibangun. Game lain masih memakai layar sementara (GameStub). */
export const DEFINITIONS: Partial<Record<GameId, AnyGame>> = { kuis };
