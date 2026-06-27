import battlesData from "@/data/battles.json";
import eventsData from "@/data/historicalEvents.json";
import troopMovementsData from "@/data/troopMovements.json";
import warsData from "@/data/wars.json";
import weaponsData from "@/data/weapons.json";
import { Battle, HistoricalEvent, TroopMovement, War, WarDataBundle, WarStats, WeaponDetail } from "@/lib/types";

export type ProviderMode = "local";

export interface WarRepository {
  getWars(): War[];
  getBattlesByWar(warId: string, untilDate?: string): Battle[];
  getTroopMovementsByWar(warId: string, untilDate?: string): TroopMovement[];
  getHistoricalEventsByWar(warId: string, untilDate?: string): HistoricalEvent[];
  getWeaponsByWar(warId: string): WeaponDetail[];
  getAggregates(warId: string, untilDate?: string): WarStats;
}

function onOrBefore(date: string, untilDate?: string): boolean {
  return !untilDate || new Date(date).getTime() <= new Date(untilDate).getTime();
}

class LocalWarRepository implements WarRepository {
  private wars: War[];
  private battles: Battle[];
  private troopMovements: TroopMovement[];
  private historicalEvents: HistoricalEvent[];
  private weapons: WeaponDetail[];

  constructor(bundle?: Partial<WarDataBundle>) {
    this.wars = (bundle?.wars ?? warsData) as War[];
    this.battles = (bundle?.battles ?? battlesData) as Battle[];
    this.troopMovements = (bundle?.troopMovements ?? troopMovementsData) as TroopMovement[];
    this.historicalEvents = (bundle?.historicalEvents ?? eventsData) as HistoricalEvent[];
    this.weapons = (bundle?.weapons ?? weaponsData) as WeaponDetail[];
  }

  getWars(): War[] {
    return this.wars;
  }

  getBattlesByWar(warId: string, untilDate?: string): Battle[] {
    return this.battles.filter((b) => b.warId === warId && onOrBefore(b.date, untilDate));
  }

  getTroopMovementsByWar(warId: string, untilDate?: string): TroopMovement[] {
    return this.troopMovements.filter((m) => m.warId === warId && onOrBefore(m.startDate, untilDate));
  }

  getHistoricalEventsByWar(warId: string, untilDate?: string): HistoricalEvent[] {
    return this.historicalEvents.filter((e) => e.warId === warId && onOrBefore(e.date, untilDate));
  }

  getWeaponsByWar(warId: string): WeaponDetail[] {
    return this.weapons.filter((w) => w.warId === warId);
  }

  getAggregates(warId: string, untilDate?: string): WarStats {
    const battles = this.getBattlesByWar(warId, untilDate);
    const events = this.getHistoricalEventsByWar(warId, untilDate);
    const weapons = this.getWeaponsByWar(warId);

    const civilianCasualtiesSoFar = battles.reduce((sum, b) => sum + (b.civilianCasualties ?? 0), 0);
    const militaryCasualtiesSoFar = battles.reduce((sum, b) => sum + (b.militaryCasualties ?? 0), 0);
    const financialCostSoFarUsd = battles.reduce((sum, b) => sum + (b.financialCostEstimateUsd ?? 0), 0);

    const weaponUsage = new Map<string, number>();
    for (const battle of battles) {
      for (const weaponId of battle.weaponsUsed ?? []) {
        const weapon = weapons.find((w) => w.id === weaponId);
        const category = weapon?.category ?? "Unknown";
        weaponUsage.set(category, (weaponUsage.get(category) ?? 0) + 1);
      }
    }
    const topWeaponCategory = [...weaponUsage.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "N/A";

    return {
      totalDisplayedBattles: battles.length,
      civilianCasualtiesSoFar,
      militaryCasualtiesSoFar,
      financialCostSoFarUsd,
      majorEventsShown: events.length,
      topWeaponCategory,
    };
  }
}

export function createWarRepository(_mode: ProviderMode = "local", bundle?: Partial<WarDataBundle>): WarRepository {
  void _mode;
  return new LocalWarRepository(bundle);
}
