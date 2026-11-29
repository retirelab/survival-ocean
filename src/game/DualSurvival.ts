export const DUAL_CAPACITY = 24;
export const PILOT_COLORS = [0xff626e, 0xffe05c, 0x60aaff] as const;
export const PILOT_ROLES = ['주인공', '게스트 1', '게스트 2'] as const;

export type UpgradeChoice = 'rapid' | 'defense' | 'attack' | 'skip';
export type UpgradeRanks = Record<Exclude<UpgradeChoice, 'skip'>, number>;
export const newRanks = (): UpgradeRanks => ({ rapid: 0, defense: 0, attack: 0 });

export interface UpgradeStats {
  attackMultiplier: number;
  defenseMultiplier: number;
  rapidFireMultiplier: number;
  bulletSpeedMultiplier: number;
  autoFireEnabled: boolean;
  regenAmount: number;
  regenInterval: number;
  regenTimer: number;
}

export const newUpgradeStats = (): UpgradeStats => ({
  attackMultiplier: 1, defenseMultiplier: 1, rapidFireMultiplier: 1, bulletSpeedMultiplier: 1,
  autoFireEnabled: true, regenAmount: 0, regenInterval: 0, regenTimer: 0,
});

export function applyPilotUpgrade(stats: UpgradeStats, choice: UpgradeChoice, rank: number): string {
  if (choice === 'rapid') {
    stats.rapidFireMultiplier = [1.1, 2, 4, 11][rank];
    stats.autoFireEnabled = true;
    if (rank === 3) stats.attackMultiplier *= 0.5;
    return `⚡ 난사 강화 완료! 난사속도 ${stats.rapidFireMultiplier}배${rank === 3 ? ' · 공격력 1/2' : ''}`;
  }
  if (choice === 'defense') {
    stats.defenseMultiplier = [2, 4, 5, 8][rank];
    if (rank === 1) stats.attackMultiplier = Math.max(stats.attackMultiplier, 2);
    if (rank >= 2) {
      stats.regenAmount = rank === 2 ? 5 : 10;
      stats.regenInterval = rank === 2 ? 20 : 10;
      stats.regenTimer = stats.regenInterval;
    }
    return `🛡️ 방어 강화 완료! 방어력 ${stats.defenseMultiplier}배${rank >= 2 ? ` · ${stats.regenInterval}초마다 ${stats.regenAmount} 회복` : ''}`;
  }
  if (choice === 'attack') {
    stats.attackMultiplier = [2, 4, 5, 10][rank];
    if (rank === 2) stats.autoFireEnabled = false;
    if (rank === 3) stats.bulletSpeedMultiplier = 0.65;
    return `⚔️ 공격 강화 완료! 공격력 ${stats.attackMultiplier}배${rank === 2 ? ' · 난사 불가' : rank === 3 ? ' · 총알 속도 저하' : ''}`;
  }
  return '🚫 이번 강화는 포기했습니다. 현재 능력치를 유지합니다.';
}

export function standardPads(pads: ArrayLike<Gamepad | null>): Gamepad[] {
  return Array.from(pads).filter((pad): pad is Gamepad => Boolean(pad?.connected && pad.mapping === 'standard'));
}

export interface ControllerSlot { index: number; id: string }
export const controllerKey = ({ index, id }: ControllerSlot) => `${index}:${id}`;

export class DualLobby {
  readonly slots: Array<ControllerSlot | undefined> = [undefined, undefined, undefined];
  private cursors = new Map<string, number>();
  count = 0;

  sync(pads: ControllerSlot[]) {
    this.count = pads.length;
    const connected = new Set(pads.map(controllerKey));
    for (const key of this.cursors.keys()) if (!connected.has(key)) this.cursors.delete(key);
    this.slots.forEach((slot, i) => {
      if (slot && (!connected.has(controllerKey(slot)) || i >= this.count)) this.slots[i] = undefined;
    });
  }

  cursor(pad: ControllerSlot) {
    return Math.min(this.cursors.get(controllerKey(pad)) ?? this.slots.findIndex(slot => !slot), this.count - 1);
  }

  move(pad: ControllerSlot, step: number) {
    const limit = Math.min(3, this.count);
    if (limit > 0) this.cursors.set(controllerKey(pad), (Math.max(0, this.cursor(pad)) + step + limit) % limit);
  }

  assign(pad: ControllerSlot, index = this.cursor(pad)) {
    if (this.count < 2 || this.count > 3 || index < 0 || index >= this.count) return false;
    const key = controllerKey(pad);
    const occupied = this.slots[index];
    if (occupied && controllerKey(occupied) !== key) return false;
    this.release(pad);
    this.slots[index] = { index: pad.index, id: pad.id };
    this.cursors.set(key, index);
    return true;
  }

  release(pad: ControllerSlot) {
    const index = this.slots.findIndex(slot => slot && controllerKey(slot) === controllerKey(pad));
    if (index < 0) return false;
    this.slots[index] = undefined;
    return true;
  }

  get ready() {
    return this.count >= 2 && this.count <= 3 && this.slots.slice(0, this.count).every(Boolean);
  }
}

export function occupiedSubmarine(ships: readonly string[], id: string, target: number) {
  return id === 'basic' ? -1 : ships.findIndex((ship, index) => index !== target && ship === id);
}
