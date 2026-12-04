import type { HelicoprionSave } from './Helicoprion.js';

export const DEEP_ZONE = 2;
export const RUINED_PASSAGE_ZONE = 14;
export const DEATH_VALLEY_ZONE = 15;
export const MEGALODON = { hp: 9000, attack: 100, escapePresses: 4, gripSeconds: 3.6 } as const;
export const MEGALODON_MATERIALS = {
  tooth: '메갈로돈의 끔찍한 앞니', scale: '메갈로돈의 비늘', meat: '메갈로돈의 살점',
} as const;
const { tooth, scale, meat } = MEGALODON_MATERIALS;
export const MEGALODON_LOOT = [tooth, tooth, tooth, tooth, scale, meat, meat, meat, meat, meat] as const;

export interface MegalodonSave {
  phase: 'idle' | 'fight' | 'corpse' | 'cleared';
  hp: number;
  harvested: number;
}

export const newMegalodon = (): MegalodonSave => ({ phase: 'idle', hp: MEGALODON.hp, harvested: 0 });
export const deathValleyUnlocked = (save?: HelicoprionSave) =>
  save?.defeated === true || save?.hp === 0 || save?.shipwreckUnlocked === true;

export function isMegalodonSave(value: unknown): value is MegalodonSave {
  if (!value || typeof value !== 'object') return false;
  const { phase, hp, harvested } = value as MegalodonSave;
  if (!Number.isFinite(hp) || hp < 0 || hp > MEGALODON.hp || !Number.isInteger(harvested) ||
    harvested < 0 || harvested > MEGALODON_LOOT.length) return false;
  switch (phase) {
    case 'idle': return hp === MEGALODON.hp && harvested === 0;
    case 'fight': return hp > 0 && harvested === 0;
    case 'corpse': return hp === 0 && harvested < MEGALODON_LOOT.length;
    case 'cleared': return hp === 0 && harvested === MEGALODON_LOOT.length;
    default: return false;
  }
}

export function harvestMegalodon(save: MegalodonSave) {
  if (save.phase !== 'corpse') return undefined;
  const item = MEGALODON_LOOT[save.harvested];
  save.harvested++;
  if (save.harvested === MEGALODON_LOOT.length) save.phase = 'cleared';
  return item;
}

export const escapedMegalodon = (presses: number) => presses >= MEGALODON.escapePresses;
