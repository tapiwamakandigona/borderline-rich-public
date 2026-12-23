import { expect, it } from 'vitest';
import { REGIONS } from '../src/core/data/regions';
import { lawsFor } from '../src/core/laws';

it('changes rules on elections and restores them when former rulers return', () => {
  for (const region of REGIONS) {
    for (const party of [...region.factions, region.factions[0]]) {
      const rules = lawsFor(region.id, party.id);
      expect(rules).toEqual({
        ...region.baseLaws, ...party.platform,
        categoryMods: { ...region.baseLaws.categoryMods, ...party.platform?.categoryMods },
      });
      expect(Object.isFrozen(rules.categoryMods)).toBe(true);
      expect(lawsFor(region.id, party.id)).toBe(rules);
    }
  }
});
