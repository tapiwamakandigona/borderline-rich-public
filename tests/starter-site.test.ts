import { expect, it } from 'vitest';
import { buyVacant, starterSite, vacantPrice } from '../src/core/actions';
import { getCity } from '../src/core/city';
import { STARTER, BIZ } from '../src/core/data/businesses';
import { REGIONS } from '../src/core/data/regions';
import { allowedBiz } from '../src/core/economy';
import { newGame } from '../src/core/state';

for (const { id } of REGIONS) {
  it(`quotes a buildable first business including land in ${id}`, () => {
    const state = newGame(id, 11);
    const biz = STARTER[id];
    const candidates = getCity(id).lots.filter(lot => !lot.civic &&
      state.regions[id].lots[lot.id].owner === 'vacant' && allowedBiz(id, lot).includes(BIZ[biz]));
    const site = starterSite(state)!;
    expect(site.name).toBe(BIZ[biz].name);
    expect(site.price).toBe(Math.min(...candidates.map(l => vacantPrice(state, id, l.id, biz))));
    expect(state.cash).toBe(0);
    state.cash = site.price - 1;
    expect(buyVacant(state, id, site.id, biz).ok).toBe(false);
    state.cash = site.price;
    expect(buyVacant(state, id, site.id, biz).ok).toBe(true);
    expect(state.cash).toBe(0);
    expect(starterSite(state)?.id).not.toBe(site.id);
    for (const lot of candidates) state.regions[id].lots[lot.id].owner = 'npc';
    expect(starterSite(state)).toBeUndefined();
  });
}
