import type { MX3Save } from './MX3.js';

export const BASE_ENTRANCE_ZONE = 12;
export const ENTRANCE_SHIP_HP = 3400;
export const ENTRANCE_SHIP_ATTACK = 20;

export const ENTRANCE_SHIPS = [
  { name: '티가', ship: 'fire', color: 0xfb714b, ink: '#ff9e88', shot: '불덩이 발사', close: '짧은 화염방사' },
  { name: '프리잔느', ship: 'ice', color: 0x79d9ff, ink: '#a5e8ff', shot: '고드름 발사', close: '눈가루 흩뿌리기' },
  { name: '썬디스', ship: 'electric', color: 0xfde568, ink: '#ffe989', shot: '일렉트로 버스터', close: '전기일격' },
] as const;

export const ENTRANCE_INTRO = [
  ['???', '저기... 대장니임... 재 또 찾아왔는데요'],
  ['적의 대장', '에휴......  저런놈이 없어져야 하는데...'],
  ['???', '그냥 불로 지져버리면 되잖아요.'],
  ['???', '넌 티가잖아!'],
  ['티가', '제가 저녀석을 불태울게요!'],
  ['???', '무슨 소리를 하는거니...!'],
  ['티가', '(냉동공주가 또 왔네...)'],
  ['프리잔느', '불로 지지면 안돼.  못 움직이게 꽁꽁 얼려야지!'],
  ['???', '다 조용히 안해?!'],
  ['티가&프리잔느', '네..넵!  썬디스 격파왕님..!'],
  ['썬디스', '됐고 얘들아 전기로 마비시켜야되'],
  ['적의 대장', '마침 모였으니 잘됬다.  너희 셋이 저놈을 격파해라'],
  ['티가&프리잔느&썬디스', '넵!  알겠습니다!'],
  ['주인공', '(잘생긴 삼인방이네) 덤벼!'],
] as const;

export const ENTRANCE_OUTRO = [
  ['티가', '내... 내 화염을 꺽다니...!'],
  ['프리잔느', '니 때문에 내 얼음들이 다 녹았잖아!'],
  ['티가', '어쩌라고!'],
  ['썬디스', '일단 도망가서 대장에게 용서를 구하자.'],
  ['주인공', '(어디로 가는거지?)'],
] as const;

export interface BaseEntranceSave {
  phase: 'idle' | 'intro' | 'fight' | 'outro' | 'cleared';
  line: number;
  hp: [number, number, number];
}

export const newBaseEntrance = (): BaseEntranceSave => ({
  phase: 'idle', line: 0, hp: [ENTRANCE_SHIP_HP, ENTRANCE_SHIP_HP, ENTRANCE_SHIP_HP],
});

export function baseEntranceUnlocked(mx3?: MX3Save) {
  return mx3?.phase === 'outro' || mx3?.phase === 'cleared';
}

export function advanceBaseEntrance(state: BaseEntranceSave): BaseEntranceSave {
  if (state.phase === 'idle') return { ...state, phase: 'intro' };
  if (state.phase === 'intro') return state.line + 1 < ENTRANCE_INTRO.length
    ? { ...state, line: state.line + 1 } : { ...state, phase: 'fight', line: 0 };
  if (state.phase === 'outro') return state.line + 1 < ENTRANCE_OUTRO.length
    ? { ...state, line: state.line + 1 } : { ...state, phase: 'cleared', line: 0 };
  return state;
}

export function damageEntranceShip(state: BaseEntranceSave, index: number, damage: number): BaseEntranceSave {
  if (state.phase !== 'fight' || !state.hp[index] || !Number.isFinite(damage) || damage <= 0) return state;
  const hp = [...state.hp] as BaseEntranceSave['hp'];
  hp[index] = Math.max(0, hp[index] - damage);
  return { hp, phase: hp.every(value => value === 0) ? 'outro' : 'fight', line: 0 };
}

export function isBaseEntranceSave(value: unknown): value is BaseEntranceSave {
  if (!value || typeof value !== 'object') return false;
  const { phase, line, hp } = value as BaseEntranceSave;
  if (!Array.isArray(hp) || hp.length !== 3 || !hp.every(v => Number.isFinite(v) && v >= 0 && v <= ENTRANCE_SHIP_HP) ||
      !Number.isInteger(line) || line < 0) return false;
  switch (phase) {
    case 'idle': return line === 0 && hp.every(v => v === ENTRANCE_SHIP_HP);
    case 'intro': return line < ENTRANCE_INTRO.length && hp.every(v => v === ENTRANCE_SHIP_HP);
    case 'fight': return line === 0 && hp.some(v => v > 0);
    case 'outro': return line < ENTRANCE_OUTRO.length && hp.every(v => v === 0);
    case 'cleared': return line === 0 && hp.every(v => v === 0);
    default: return false;
  }
}

const SHIP_MANEUVER = [
  { speed: 112, range: 111, turn: 1 },
  { speed: 94, range: 124, turn: -1 },
  { speed: 138, range: 106, turn: -1 },
] as const;

export function moveEntranceShip(index: number, position: { x: number; y: number }, target: { x: number; y: number },
  width: number, height: number, dt: number, attacking: boolean) {
  const maneuver = SHIP_MANEUVER[index];
  const dx = target.x - position.x;
  const dy = target.y - position.y;
  const distance = Math.hypot(dx, dy);
  const ux = distance ? dx / distance : 1;
  const uy = distance ? dy / distance : 0;
  const approach = Math.max(-0.94, Math.min(1, (distance - maneuver.range) / 100));
  const strafe = maneuver.turn * (attacking ? 0.76 : 0.58);
  const speed = maneuver.speed * (attacking ? 0.82 : 1) * Math.min(dt, 0.08);
  const insetX = Math.min(width * 0.19, 65);
  const insetY = Math.min(height * 0.18, 60);

  return {
    x: Math.max(insetX, Math.min(width - insetX, position.x + (ux * approach - uy * strafe) * speed)),
    y: Math.max(insetY, Math.min(height - insetY, position.y + (uy * approach + ux * strafe) * speed)),
  };
}
