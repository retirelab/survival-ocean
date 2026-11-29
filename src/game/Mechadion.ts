import type { BaseEntranceSave } from './BaseEntrance.js';

export const MECHADION = { hp: 10000, partHp: 1400, attack: 75, breachDamage: 3000, megaDamage: 200 } as const;
export const MECHADION_PARTS = ['오른팔', '가운데', '왼팔'] as const;
export const MECHADION_INTRO = ['죽을 각오는 하고왔나 보군.....  뭐 어짜피 신경꺼', '네놈이 오늘 죽으니까...!'] as const;
export const MECHADION_OUTRO = ['.......', '...........', '난 살아남지 못했어......'] as const;
export const MECHADION_ATTACKS = ['volcano', 'sword', 'thunder', 'buster', 'mega', 'missiles'] as const;
export type MechadionAttack = typeof MECHADION_ATTACKS[number];
export type DodgeSide = 'bottom' | 'left' | 'right';

export interface MechadionSave {
  phase: 'idle' | 'intro' | 'descent' | 'fight' | 'outro' | 'cleared';
  line: number;
  hp: number;
  parts: [number, number, number];
}

export const newMechadion = (): MechadionSave => ({
  phase: 'idle', line: 0, hp: MECHADION.hp, parts: [MECHADION.partHp, MECHADION.partHp, MECHADION.partHp],
});
export const mechadionUnlocked = (entrance?: BaseEntranceSave) => entrance?.phase === 'cleared';
export const mechadionShielded = (state: MechadionSave) => state.parts.some(hp => hp > 0);

export function advanceMechadion(state: MechadionSave): MechadionSave {
  if (state.phase === 'idle') return { ...state, phase: 'intro' };
  if (state.phase === 'intro') return state.line + 1 < MECHADION_INTRO.length
    ? { ...state, line: state.line + 1 } : { ...state, phase: 'descent', line: 0 };
  if (state.phase === 'descent') return { ...state, phase: 'fight' };
  if (state.phase === 'outro') return state.line + 1 < MECHADION_OUTRO.length
    ? { ...state, line: state.line + 1 } : { ...state, phase: 'cleared', line: 0 };
  return state;
}

export function damageMechadion(state: MechadionSave, part: number, damage: number): MechadionSave {
  if (state.phase !== 'fight' || !Number.isFinite(damage) || damage <= 0) return state;
  if (mechadionShielded(state)) {
    if (!state.parts[part]) return state;
    const parts = [...state.parts] as MechadionSave['parts'];
    parts[part] = Math.max(0, parts[part] - damage);
    return { ...state, parts, hp: parts.every(hp => hp === 0) ? state.hp - MECHADION.breachDamage : state.hp };
  }
  const hp = Math.max(0, state.hp - damage);
  return { ...state, hp, phase: hp === 0 ? 'outro' : 'fight', line: 0 };
}

export function swordSafeZone(side: DodgeSide, x: number, y: number, width: number, height: number) {
  return side === 'bottom' ? y >= height * 0.76 : side === 'left' ? x <= width * 0.25 : x >= width * 0.75;
}

export function isMechadionSave(value: unknown): value is MechadionSave {
  if (!value || typeof value !== 'object') return false;
  const { phase, line, hp, parts } = value as MechadionSave;
  if (!Array.isArray(parts) || parts.length !== 3 || !parts.every(p => Number.isFinite(p) && p >= 0 && p <= MECHADION.partHp) ||
      !Number.isFinite(hp) || hp < 0 || hp > MECHADION.hp || !Number.isInteger(line) || line < 0) return false;
  const shielded = parts.some(p => p > 0);
  const pristine = hp === MECHADION.hp && parts.every(p => p === MECHADION.partHp);
  switch (phase) {
    case 'idle': case 'descent': return pristine && line === 0;
    case 'intro': return pristine && line < MECHADION_INTRO.length;
    case 'fight': return line === 0 && (shielded ? hp === MECHADION.hp : hp > 0 && hp <= MECHADION.hp - MECHADION.breachDamage);
    case 'outro': return !shielded && hp === 0 && line < MECHADION_OUTRO.length;
    case 'cleared': return !shielded && hp === 0 && line === 0;
    default: return false;
  }
}
