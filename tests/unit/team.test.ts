import { describe, expect, it } from 'vitest';
import { presentTeam, team, type TeamSeat } from '../../src/config/team';

const names = [
  'Jonathan Ellis',
  'Mei Laurent',
  'Andre Walsh',
  'Camille Duarte',
  'Omar Farid',
  'Lena Voss',
  'Patrick Nguyen',
  'Amina Diallo',
];

describe('team portfolio (TEAM-T2)', () => {
  it('returns every seat, then changes only the seat that was edited', () => {
    const shown = presentTeam(team);
    expect(shown.map((seat) => seat.name)).toEqual(names);
    expect(shown).toHaveLength(8);

    const edited: TeamSeat[] = team.map((seat) =>
      seat.role === 'CEO' ? { ...seat, name: 'Casey Quinn' } : seat,
    );
    const next = presentTeam(edited);
    expect(next.map((seat) => seat.name)).toEqual(['Casey Quinn', ...names.slice(1)]);
    expect(shown.map((seat) => seat.name)).toEqual(names);
  });
});
