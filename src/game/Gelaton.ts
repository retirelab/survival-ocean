import type { BaseEntranceSave } from './BaseEntrance.js';

export const WAREHOUSE_ZONE = 13;
export const GELATON = { hp: 6000, damage: 70, allyHp: 300, reviveSeconds: 10 } as const;
export const GELATON_LOOT = ['절리조각', '산성화된 뼈다귀', '독성 점액'] as const;
export const SEA_SOUND_RING = '바닷소리의 반지';
export const GELATON_CHOICES = ['구조대 아닌데...', '당신들 왜 여기에....?'] as const;
export const GELATON_INTRO = [
  ['티가', '이제 우리 어떡하지?'],
  ['프리잔느', '우리 여기에 평생 살는건 아니겠지 (두려워하며)'],
  ['썬디스', '어..? 저기 구조대인가?'],
  ['주인공', ''],
  ['썬디스', ''],
  ['프리잔느', '우리 좀 도와줄 수 있어? 다시는 착하게 살게. 제발.'],
  ['주인공', '(고개를 끄덕인다)'],
  ['티가', '저.... 저건 해파리?'],
] as const;
export const GELATON_REPLIES = ['.........', '심해에 물고기들을 피해 여기로 도망쳐 왔어.'] as const;
export const GELATON_OUTRO = [
  ['썬디스', '휴.. 다행이다. 바다에 이런 괴물이 있다니.'],
  ['티가', '우린 가야해. 보상으로 이 바닷소리의 반지를 줄게.'],
  ['프리잔느', '안녕. 잘 살아남아.'],
] as const;

export interface GelatonSave {
  phase: 'idle' | 'intro' | 'fight' | 'retry' | 'corpse' | 'outro' | 'cleared';
  line: number;
  choice?: 0 | 1;
  harvested: number;
}

export const newGelaton = (): GelatonSave => ({ phase: 'idle', line: 0, harvested: 0 });
export const warehouseUnlocked = (entrance?: BaseEntranceSave) => entrance?.phase === 'cleared';

export function isGelatonSave(value: unknown): value is GelatonSave {
  if (!value || typeof value !== 'object') return false;
  const { phase, line, choice, harvested } = value as GelatonSave;
  if (!Number.isInteger(line) || line < 0 || !Number.isInteger(harvested) || harvested < 0 ||
    harvested > GELATON_LOOT.length || (choice !== undefined && choice !== 0 && choice !== 1)) return false;
  switch (phase) {
    case 'idle': return line === 0 && harvested === 0 && choice === undefined;
    case 'intro': return harvested === 0 && line < GELATON_INTRO.length && (line < 3 ? choice === undefined : line === 3 || choice !== undefined);
    case 'fight': case 'retry': return line === 0 && harvested === 0 && choice !== undefined;
    case 'corpse': return line === 0 && harvested < GELATON_LOOT.length && choice !== undefined;
    case 'outro': return line < GELATON_OUTRO.length && harvested === GELATON_LOOT.length && choice !== undefined;
    case 'cleared': return line === 0 && harvested === GELATON_LOOT.length && choice !== undefined;
    default: return false;
  }
}

export type GelatonPoint = { x: number; y: number };
export type RollHeading = 0 | 1 | 2 | 3;
export const ROLL_VECTORS = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }] as const;

export function rollAtWall(point: GelatonPoint, heading: RollHeading, width: number, height: number): RollHeading {
  if (heading === 0 || heading === 2) return point.y < height / 2 ? 1 : 3;
  return point.x < width / 2 ? 0 : 2;
}
