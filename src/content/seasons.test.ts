import { describe, expect, it } from 'vitest';
import { SEASONS, SeasonPackSchema } from './seasons';

describe('paket musim', () => {
  it.each(SEASONS.map((s) => [s.id, s.pack] as const))('%s lolos skema', (_, pack) => {
    expect(() => SeasonPackSchema.parse(pack)).not.toThrow();
  });

  it('nama tim dalam satu musim tidak kembar', () => {
    for (const s of SEASONS) expect(new Set(s.pack.teamNames).size).toBe(s.pack.teamNames.length);
  });
});
