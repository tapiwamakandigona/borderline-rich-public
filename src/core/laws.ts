import type { GameState, Laws, RegionId } from './types';
import { REGION } from './data/regions';

// Rules depend only on static region data and the party in power. Each income
// tick reads them for every business. Keep one immutable result per region.
const lastRules = new Map<RegionId, { faction: string; value: Laws }>();

/** Laws = region base laws overridden by the ruling faction's platform. */
export function lawsFor(regionId: RegionId, rulingFaction: string): Laws {
  const cached = lastRules.get(regionId);
  if (cached?.faction === rulingFaction) return cached.value;
  const R = REGION[regionId];
  const ruling = R.factions.find((f) => f.id === rulingFaction);
  const p = ruling?.platform ?? {};
  const categoryMods = Object.freeze({ ...R.baseLaws.categoryMods, ...p.categoryMods });
  const value = Object.freeze({ ...R.baseLaws, ...p, categoryMods });
  lastRules.set(regionId, { faction: rulingFaction, value });
  return value;
}
export const laws = (state: GameState, regionId: RegionId): Laws => lawsFor(regionId, state.regions[regionId].ruling);
/** The faction in power when a new game starts (highest base popularity). */
export const startingRuler = (regionId: RegionId) => [...REGION[regionId].factions].sort((a, b) => b.basePopularity - a.basePopularity)[0].id;

export const costIndex = (regionId: RegionId) => REGION[regionId].economy.costIndex;
