import Phaser from 'phaser';
import type { GameAudio } from '../audio/GameAudio';
import { BOSS_TRACKS } from '../game/ZoneMusic';
import { distanceToSegment, segmentHitsRect } from '../game/SubmarineCombat';
import { MECHADION, MECHADION_ATTACKS, MECHADION_INTRO, MECHADION_OUTRO, MECHADION_PARTS, advanceMechadion,
  damageMechadion, mechadionShielded, newMechadion, swordSafeZone, type DodgeSide, type MechadionAttack, type MechadionSave } from '../game/Mechadion';

type Point = { x: number; y: number };
type Target = Point & { pilot: number };
interface Host {
  targets(): Target[];
  damage(pilot: number, damage: number, name: string, fixed?: boolean): void;
  stopInput(): void;
  notice(message: string): void;
  save(): void;
}
const NAMES: Record<MechadionAttack, string> = {
  volcano: '불케이노 빔', sword: '블리자드 소드', thunder: '썬더',
  buster: '스페셜 버스터', mega: '하이퍼 차징 → 메가 캐넌', missiles: '마구쏘기',
};
const COLOR: Record<MechadionAttack, number> = {
  volcano: 0xff572c, sword: 0x58bfff, thunder: 0xffeb64, buster: 0xc177ff, mega: 0x73e7ff, missiles: 0xfebd53,
};
const DODGE: Record<DodgeSide, string> = { bottom: '맨 아래', left: '왼쪽 끝', right: '오른쪽 끝' };
const SIDES = ['bottom', 'left', 'right'] as const;
const DESCENT_SECONDS = 3.4;
const EXPLOSION_SECONDS = 0.8;
const ATTACK_INTERVAL = 1.08;
const PILOT_SPEED_MULTIPLIER = 1.35;
const VOLCANO_SHOTS = 10;
const VOLCANO_INTERVAL = 0.038;
const VOLCANO_FLIGHT = 0.24;
const SWORD_SWING = 0.36;

interface Pattern {
  kind: MechadionAttack;
  wait: number;
  count: number;
  aim: Point;
  side: DodgeSide;
  firing: boolean;
  hit: Set<number>;
}
interface Blast {
  kind: MechadionAttack;
  from: Point;
  to: Point;
  radius: number;
  side: DodgeSide;
  ttl: number;
  hit: Set<number>;
}
interface Projectile extends Point { vx: number; vy: number; ttl: number; radius: number; kind: 'thunder' | 'missiles' }

export class MechadionBoss {
  private state = newMechadion();
  private active = false;
  private cinematic = 0;
  private clock = 0;
  private tillAttack = 0;
  private attackIndex = 0;
  private patterns: Pattern[] = [];
  private blasts: Blast[] = [];
  private missiles: Projectile[] = [];
  private art?: Phaser.GameObjects.Graphics;
  private effects?: Phaser.GameObjects.Graphics;
  private overlay?: Phaser.GameObjects.Graphics;
  private prompt?: Phaser.GameObjects.Text;
  private title?: Phaser.GameObjects.Text;
  private subtitle?: Phaser.GameObjects.Text;
  private pieces: Phaser.GameObjects.Image[] = [];

  constructor(private readonly scene: Phaser.Scene, private readonly audio: GameAudio, private readonly host: Host) {}

  static preload(scene: Phaser.Scene) { scene.load.image('mechadion-1890', 'assets/boss/mechadion-1890.webp'); }
  get pilotSpeedMultiplier() { return this.active && this.state.phase === 'fight' ? PILOT_SPEED_MULTIPLIER : 1; }
  get talking() { return this.active && (this.state.phase === 'intro' || this.state.phase === 'outro'); }
  get locksInput() { return this.talking || this.active && (this.state.phase === 'descent' || this.cinematic > 0 && this.state.phase === 'cleared'); }
  snapshot(): MechadionSave { return { ...this.state, parts: [...this.state.parts] }; }
  load(save?: MechadionSave) { this.state = save ? { ...save, parts: [...save.parts] } : newMechadion(); }

  enter(unlocked: boolean) {
    if (!unlocked || this.active) return;
    this.active = true;
    this.clock = 0;
    this.cinematic = this.state.phase === 'descent' ? DESCENT_SECONDS : 0;
    this.tillAttack = 0.45;
    this.attackIndex = 0;
    this.art = this.scene.add.graphics().setDepth(4);
    this.effects = this.scene.add.graphics().setDepth(14);
    this.overlay = this.scene.add.graphics().setDepth(69);
    const style = { fontFamily: 'system-ui,sans-serif', color: '#dffaff', backgroundColor: '#071524', padding: { x: 9, y: 6 } };
    this.prompt = this.scene.add.text(0, 0, '엿듣기 · Xbox A / F / V', { ...style, fontSize: '14px' }).setOrigin(0.5).setDepth(29);
    this.title = this.scene.add.text(0, 0, '', { ...style, fontSize: '15px', align: 'center' }).setOrigin(0.5).setDepth(30);
    this.subtitle = this.scene.add.text(0, 0, '', { ...style, fontSize: '17px', lineSpacing: 7 }).setOrigin(0.5, 1).setDepth(72);
    this.pieces = [0, 1, 2].map(index => {
      const image = this.scene.add.image(0, 0, 'mechadion-1890').setDepth(5);
      const start = Math.floor(image.width * index / 3);
      return image.setCrop(start, 0, Math.floor(image.width * (index + 1) / 3) - start, image.height);
    });
    if (this.state.phase === 'fight') this.audio.setBossMusic(BOSS_TRACKS.mechadion);
    this.layout();
  }

  leave() {
    if (!this.active) return;
    this.active = false;
    if (this.state.phase === 'fight') this.audio.setBossMusic(null);
    this.clearAttacks();
    for (const item of [...this.pieces, this.art, this.effects, this.overlay, this.prompt, this.title, this.subtitle]) item?.destroy();
    this.pieces = [];
    this.art = this.effects = this.overlay = undefined;
    this.prompt = this.title = this.subtitle = undefined;
    this.cinematic = 0;
  }

  interact() {
    if (!this.active || (!this.talking && (this.state.phase !== 'idle' || !this.nearWreck()))) return false;
    const previous = this.state.phase;
    this.state = advanceMechadion(this.state);
    if (previous !== this.state.phase) {
      this.host.stopInput();
      if (this.state.phase === 'descent') this.cinematic = DESCENT_SECONDS;
      if (this.state.phase === 'cleared') {
        this.cinematic = EXPLOSION_SECONDS;
        this.audio.playExplosion();
        this.scene.cameras.main.shake(520, 0.018);
      }
      this.host.save();
    }
    this.layout();
    return true;
  }

  handlePointer(x: number, y: number) {
    if (this.locksInput) {
      if (this.talking && this.subtitle?.getBounds().contains(x, y)) this.interact();
      return true;
    }
    return Boolean(this.prompt?.visible && this.prompt.getBounds().contains(x, y) && this.interact());
  }

  private nearWreck() {
    const { width, height } = this.scene.scale;
    const p = this.host.targets()[0];
    return !!p && Math.hypot((p.x - width / 2) / Math.min(width * 0.39, 340), (p.y - height) / Math.min(height * 0.33, 180)) <= 1;
  }

  private bounds() {
    const { width, height } = this.scene.scale;
    const w = Math.min(width * 0.9, height * 1.68, 920);
    const h = w * (this.pieces[0]?.height ?? 320) / (this.pieces[0]?.width ?? 840);
    return { x: (width - w) / 2, y: Math.max(47, height * 0.145), w, h };
  }

  layout() {
    if (!this.active) return;
    const { width, height } = this.scene.scale;
    this.prompt?.setPosition(width / 2, height * 0.69).setVisible(this.state.phase === 'idle' && this.nearWreck());
    this.subtitle?.setPosition(width / 2, height - 34).setVisible(this.talking);
    if (this.talking) {
      const lines = this.state.phase === 'intro' ? MECHADION_INTRO : MECHADION_OUTRO;
      this.subtitle?.setWordWrapWidth(Math.min(width - 42, 650)).setText(`적의 대장\n${lines[this.state.line]}\n다음 ▶  F / Xbox A / 터치`);
    }
    this.drawScene();
  }

  private drawScene() {
    const { width, height } = this.scene.scale;
    const g = this.art!.clear();
    const overlay = this.overlay!.clear();
    const b = this.bounds();
    const fight = this.state.phase === 'fight';
    const exploding = this.state.phase === 'cleared' && this.cinematic > 0;
    const descent = this.state.phase === 'descent';
    const reveal = descent ? 1 - this.cinematic / DESCENT_SECONDS : 1;
    this.title?.setVisible(fight);
    if (['idle', 'intro', 'descent'].includes(this.state.phase)) {
      const x = width / 2, y = height * 0.98, w = Math.min(width * 0.71, 620), h = height * 0.23;
      g.fillStyle(0x080d1a).fillEllipse(x, y, w, h * 1.22);
      g.fillStyle(0x3d4151).fillEllipse(x + w * 0.02, y, w * 0.94, h);
      g.fillStyle(0x171b29).fillEllipse(x, y + h * 0.15, w * 0.51, h * 0.74);
      for (let i = -2; i <= 2; i++) {
        const px = x + i * w * 0.16;
        g.fillStyle(0x773d97, 0.66).fillRoundedRect(px - w * 0.048, y - h * (0.28 + (2 - Math.abs(i)) * 0.09), w * 0.097, h * 0.17, 3);
        g.lineStyle(3, 0x181726).lineBetween(px - w * 0.035, y - h * 0.45, px + w * 0.023, y + h * 0.17);
        g.fillStyle(0x9f7336).fillTriangle(px + w * 0.04, y - h * 0.41, px + w * 0.065, y - h * 0.66, px + w * 0.089, y - h * 0.40);
      }
    }
    for (const [index, piece] of this.pieces.entries()) {
      piece.setDisplaySize(b.w, b.h).setPosition(b.x + b.w / 2, b.y + b.h / 2).setVisible(fight || this.state.phase === 'outro' || exploding);
      piece.setAlpha(exploding ? this.cinematic / EXPLOSION_SECONDS : this.state.parts[index] <= 0 ? 0.55 : 1);
      if (this.state.parts[index] <= 0) piece.setTint(0x666e82);
      else piece.clearTint();
    }
    if (descent) {
      overlay.fillStyle(0xd51c29, reveal < 0.13 ? 0.91 : 0.66).fillRect(0, 0, width, height);
      const y = Phaser.Math.Linear(-b.h * 0.5, b.y + b.h * 0.47, reveal);
      const x = width / 2;
      overlay.fillStyle(0x22aefe, 0.18).fillEllipse(x, y, b.w, b.h * 0.94);
      overlay.lineStyle(4, 0x35cbff, 0.94).strokeEllipse(x, y, b.w * 0.29, b.h * 0.68);
      overlay.lineBetween(x - b.w * 0.47, y + b.h * 0.20, x - b.w * 0.21, y - b.h * 0.27);
      overlay.lineBetween(x + b.w * 0.47, y + b.h * 0.20, x + b.w * 0.21, y - b.h * 0.27);
      overlay.fillStyle(0xcafaff, 0.9).fillCircle(x, y, Math.max(4, b.w * 0.018));
    }
    if (exploding) {
      const t = 1 - this.cinematic / EXPLOSION_SECONDS;
      const x = width / 2, y = b.y + b.h * 0.48;
      overlay.fillStyle(0xff7a30, (1 - t) * 0.43).fillRect(0, 0, width, height);
      for (let i = 0; i < 13; i++) {
        const angle = i * 2.4;
        const distance = (0.03 + t * 0.38) * b.w;
        overlay.fillStyle(i % 2 ? 0xff8128 : 0xfff1a3, 1 - t)
          .fillCircle(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance * 0.54, 6 + (i % 4) * 5);
      }
    }
    if (!fight) return;

    const shielded = mechadionShielded(this.state);
    this.title?.setPosition(width / 2, 28)
      .setText(`메카디온 1890 · ${Math.ceil(this.state.hp)} / ${MECHADION.hp}`);
    const w = Math.min(width * 0.76, 600);
    overlay.fillStyle(0x182031).fillRect((width - w) / 2, 48, w, 6);
    overlay.fillStyle(0xf55763).fillRect((width - w) / 2, 48, w * this.state.hp / MECHADION.hp, 6);
    if (shielded) {
      this.effects?.lineStyle(3, 0x61ff9e, 0.63).strokeEllipse(width / 2, b.y + b.h * 0.48, b.w * 1.03, b.h * 1.08);
      for (let i = 0; i < 3; i++) {
        const x = b.x + b.w * (i + 1 / 2) / 3;
        const partWidth = b.w * 0.20;
        overlay.fillStyle(0x102b2a).fillRect(x - partWidth / 2, b.y + b.h + 4, partWidth, 5);
        overlay.fillStyle(0x72f2a8).fillRect(x - partWidth / 2, b.y + b.h + 4, partWidth * this.state.parts[i] / MECHADION.partHp, 5);
      }
    }
  }

  hitSegment(ax: number, ay: number, bx: number, by: number, radius: number, damage: number) {
    if (!this.active || this.state.phase !== 'fight') return false;
    const b = this.bounds();
    const shielded = mechadionShielded(this.state);
    const parts = [0, 1, 2].filter(i => !shielded || this.state.parts[i] > 0);
    parts.sort((a, c) => Math.abs(ax - (b.x + (a + 0.5) * b.w / 3)) - Math.abs(ax - (b.x + (c + 0.5) * b.w / 3)));
    const part = parts.find(i => {
      const w = b.w / 3;
      return segmentHitsRect(ax, ay, bx, by, { x: b.x + i * w + w * 0.09 - radius, y: b.y + b.h * 0.10 - radius,
        width: w * 0.82 + radius * 2, height: b.h * 0.78 + radius * 2 });
    });
    if (part === undefined) return false;
    const before = this.state;
    this.state = damageMechadion(before, part, damage);
    if (shielded && this.state.parts[part] === 0) {
      this.audio.playExplosion();
      this.host.notice(mechadionShielded(this.state) ? `${MECHADION_PARTS[part]} 파괴!` : '초록 배리어 파괴! 3,000 피해');
    } else this.audio.playHit();
    if (this.state.phase === 'outro') {
      this.clearAttacks();
      this.audio.setBossMusic(null);
      this.host.stopInput();
      this.host.save();
      this.layout();
    }
    return true;
  }

  update(dt: number) {
    if (!this.active) return;
    this.clock += dt;
    this.effects?.clear();
    if (this.cinematic > 0) {
      this.cinematic = Math.max(0, this.cinematic - dt);
      if (this.cinematic === 0) {
        if (this.state.phase === 'descent') {
          this.state = advanceMechadion(this.state);
          this.audio.setBossMusic(BOSS_TRACKS.mechadion);
          this.host.notice('메카디온 1890 · 오른팔·가운데·왼팔을 파괴해 배리어를 깨세요!');
          this.host.save();
        } else if (this.state.phase === 'cleared') this.host.notice('메카디온 1890 격파!');
      }
    }
    if (this.state.phase !== 'fight') { this.layout(); return; }
    this.drawScene();
    this.updateAttacks(dt);
  }

  private clearAttacks() {
    this.patterns = [];
    this.blasts = [];
    this.missiles = [];
    this.effects?.clear();
  }

  private schedule(kind: MechadionAttack, delay = 0) {
    const targets = this.host.targets();
    const target = targets[this.attackIndex % Math.max(1, targets.length)];
    if (!target) return;
    const count = kind === 'volcano' ? VOLCANO_SHOTS : kind === 'missiles' ? 15 : kind === 'thunder' ? 4 : 1;
    const wait = kind === 'mega' ? 2.05 : kind === 'sword' ? 0.98 : kind === 'buster' ? 0.70 : 0.48;
    const { width, height } = this.scene.scale;
    this.patterns.push({ kind, wait: wait + delay, count, aim: { x: target.x / width, y: target.y / height },
      side: SIDES[Math.floor(Math.random() * SIDES.length)], firing: false, hit: new Set() });
  }

  private origin(kind: MechadionAttack): Point {
    const b = this.bounds();
    if (kind === 'volcano') return { x: b.x + b.w * 0.07, y: b.y + b.h * 0.95 };
    if (kind === 'sword') return { x: b.x + b.w * 0.93, y: b.y + b.h * 0.89 };
    return { x: b.x + b.w * 0.5, y: b.y + b.h * 0.71 };
  }

  private lane(from: Point, target: Point): Point {
    const angle = Math.atan2(target.y - from.y, target.x - from.x);
    const length = Math.hypot(this.scene.scale.width, this.scene.scale.height) * 1.18;
    return { x: from.x + Math.cos(angle) * length, y: from.y + Math.sin(angle) * length };
  }

  private updateAttacks(dt: number) {
    const { width, height } = this.scene.scale;
    const g = this.effects!;
    this.tillAttack -= dt;
    if (this.tillAttack <= 0) {
      this.schedule(MECHADION_ATTACKS[this.attackIndex % MECHADION_ATTACKS.length]);
      this.attackIndex++;
      if (this.attackIndex % 4 === 0) this.schedule('thunder', 0.28);
      this.tillAttack += ATTACK_INTERVAL;
    }

    const announcements: string[] = [];
    for (const pattern of this.patterns) {
      pattern.wait -= dt;
      const target = { x: pattern.aim.x * width, y: pattern.aim.y * height };
      if (!pattern.firing && pattern.wait > 0) {
        const name = NAMES[pattern.kind];
        const label = pattern.kind === 'sword' ? `${name} · ${DODGE[pattern.side]}으로 회피` : name;
        if (!announcements.includes(label)) announcements.push(label);
        this.warning(pattern, target);
      }
      const interval = pattern.kind === 'volcano' ? VOLCANO_INTERVAL : pattern.kind === 'missiles' ? 0.064 : 0.19;
      while (pattern.wait <= 0 && pattern.count > 0) {
        this.release(pattern, target, dt);
        pattern.firing = true;
        pattern.count--;
        pattern.wait += interval;
      }
    }
    this.patterns = this.patterns.filter(p => p.count > 0);
    if (announcements.length) this.title?.setText(`메카디온 1890 · ${Math.ceil(this.state.hp)} / 10000\n${announcements.slice(0, 2).join(' · ')}`);

    const targets = this.host.targets();
    for (const blast of this.blasts) {
      if (!this.active) return;
      g.lineStyle(Math.max(2, blast.radius * 2), COLOR[blast.kind], 0.59);
      let from = blast.from;
      let to = blast.to;
      let canHit = true;
      if (blast.kind === 'volcano') {
        const tail = 1 - blast.ttl / VOLCANO_FLIGHT;
        const tip = 1 - (blast.ttl - dt) / VOLCANO_FLIGHT;
        const along = (t: number) => ({
          x: Phaser.Math.Linear(blast.from.x, blast.to.x, t),
          y: Phaser.Math.Linear(blast.from.y, blast.to.y, t),
        });
        from = along(Math.max(0, tail - 0.085));
        to = along(Math.min(1, tip));
        g.lineStyle(blast.radius * 3.6, 0xff491d, 0.35).lineBetween(from.x, from.y, to.x, to.y);
        g.lineStyle(blast.radius * 1.6, 0xff9237, 0.96).lineBetween(from.x, from.y, to.x, to.y);
        g.lineStyle(blast.radius * 0.62, 0xffefae, 0.94).lineBetween(from.x, from.y, to.x, to.y);
        g.fillStyle(0xffe2a1, 0.94).fillEllipse(to.x, to.y, blast.radius * 1.35, blast.radius * 1.35);
      } else if (blast.kind === 'sword') {
        const progress = 1 - Math.max(0, blast.ttl - dt) / SWORD_SWING;
        this.drawSwordZone(blast.side, 0.25 * (1 - progress));
        this.drawIceBlade(blast.side, progress, true);
        canHit = progress >= 0.23;
      } else if (blast.kind === 'thunder') {
        g.lineStyle(5, COLOR.thunder, 1).lineBetween(blast.to.x - 22, 0, blast.to.x + 11, blast.to.y * 0.62);
        g.lineBetween(blast.to.x + 11, blast.to.y * 0.62, blast.to.x, blast.to.y);
        g.strokeCircle(blast.to.x, blast.to.y, blast.radius);
      } else {
        g.lineBetween(blast.from.x, blast.from.y, blast.to.x, blast.to.y);
        g.lineStyle(Math.max(2, blast.radius * 0.51), 0xfff9e8, 0.92).lineBetween(blast.from.x, blast.from.y, blast.to.x, blast.to.y);
      }
      for (const p of targets) {
        if (!this.active) return;
        if (!canHit || blast.hit.has(p.pilot)) continue;
        const hit = blast.kind === 'sword' ? !swordSafeZone(blast.side, p.x, p.y, width, height)
          : blast.kind === 'thunder' ? Math.hypot(p.x - blast.to.x, p.y - blast.to.y) <= blast.radius + 12
            : distanceToSegment(p.x, p.y, from.x, from.y, to.x, to.y) <= blast.radius + 10;
        if (!hit) continue;
        blast.hit.add(p.pilot);
        this.host.damage(p.pilot, blast.kind === 'mega' ? MECHADION.megaDamage : MECHADION.attack, NAMES[blast.kind], blast.kind === 'mega');
      }
      blast.ttl -= dt;
    }
    this.blasts = this.blasts.filter(b => b.ttl > 0);

    for (const shot of this.missiles) {
      if (!this.active) return;
      const x = shot.x, y = shot.y;
      shot.x += shot.vx * dt;
      shot.y += shot.vy * dt;
      shot.ttl -= dt;
      const p = targets.find(p => distanceToSegment(p.x, p.y, x, y, shot.x, shot.y) <= shot.radius + 11);
      if (p) { shot.ttl = 0; this.host.damage(p.pilot, MECHADION.attack, NAMES[shot.kind]); }
      else {
        g.lineStyle(shot.radius * 1.4, COLOR[shot.kind], 0.78).lineBetween(x, y, shot.x, shot.y);
        g.fillStyle(0xfff8c1).fillCircle(shot.x, shot.y, shot.radius);
      }
    }
    this.missiles = this.missiles.filter(p => p.ttl > 0 && p.x > -32 && p.x < width + 32 && p.y > -32 && p.y < height + 32);
  }

  private warning(p: Pattern, target: Point) {
    const g = this.effects!;
    const from = this.origin(p.kind);
    if (p.kind === 'sword') {
      this.drawSwordZone(p.side, 0.14);
      this.drawIceBlade(p.side, 0, false);
      return;
    }
    if (p.kind === 'thunder') { g.lineStyle(3, COLOR.thunder, 0.72).strokeCircle(target.x, target.y, 32); return; }
    const to = this.lane(from, target);
    if (p.kind === 'volcano') {
      g.lineStyle(13, COLOR.volcano, 0.24).lineBetween(from.x, from.y, to.x, to.y);
      g.lineStyle(2, 0xffa057, 0.72).lineBetween(from.x, from.y, to.x, to.y);
      return;
    }
    const radius = p.kind === 'mega' ? 62 : p.kind === 'buster' ? 43 : 9;
    g.lineStyle(radius * 2, COLOR[p.kind], 0.18).lineBetween(from.x, from.y, to.x, to.y);
    if (p.kind === 'mega') g.fillStyle(COLOR.mega, 0.61).fillCircle(from.x, from.y, 14 + 12 * Math.sin(this.clock * 13) ** 2);
  }

  private drawSwordZone(side: DodgeSide, alpha: number) {
    const { width, height } = this.scene.scale;
    const g = this.effects!;
    g.fillStyle(COLOR.sword, alpha);
    if (side === 'bottom') g.fillRect(0, 0, width, height * 0.76);
    else if (side === 'left') g.fillRect(width * 0.25, 0, width * 0.75, height);
    else g.fillRect(0, 0, width * 0.75, height);
  }

  private drawIceBlade(side: DodgeSide, progress: number, swinging: boolean) {
    const g = this.effects!;
    const { width, height } = this.scene.scale;
    const from = this.origin('sword');
    const length = Math.min(width * 0.80, height * 0.99);
    const grip = length * 0.044;
    const reversed = side === 'right';
    const start = reversed ? 3.19 : 1.58;
    const end = reversed ? 1.78 : side === 'left' ? 2.64 : 3.19;
    const angleAt = (t: number) => Phaser.Math.Linear(start, end, Math.sin(t * Math.PI / 2));
    const angle = angleAt(progress);
    const point = (along: number, across: number) => ({
      x: from.x + Math.cos(angle) * length * along - Math.sin(angle) * grip * across,
      y: from.y + Math.sin(angle) * length * along + Math.cos(angle) * grip * across,
    });

    if (swinging) {
      for (let i = 1; i <= 6; i++) {
        const step = progress - i * 0.045;
        if (step <= 0) break;
        const trail = angleAt(step);
        g.lineStyle(grip * (2.2 - i * 0.22), 0x64dfff, (1 - progress * 0.67) * (0.27 - i * 0.027))
          .lineBetween(from.x + Math.cos(trail) * length * 0.22, from.y + Math.sin(trail) * length * 0.22,
            from.x + Math.cos(trail) * length, from.y + Math.sin(trail) * length);
      }
    }

    const base = point(-0.03, 0);
    const edge = point(0.21, -1.65);
    const tip = point(1, 0);
    const farEdge = point(0.66, 0.90);
    const heel = point(0.15, 1.23);
    const ridge = point(0.46, -0.18);
    const outline = [base, edge, tip, farEdge, heel];
    const alpha = swinging ? 1 - Math.max(0, progress - 0.78) * 2.2 : 0.74;
    g.fillStyle(0x2495e1, alpha).fillPoints(outline, true);
    g.fillStyle(0xd3f9ff, alpha).fillPoints([base, edge, tip, ridge], true);
    g.fillStyle(0x6be6ff, alpha).fillPoints([base, ridge, tip, farEdge, heel], true);
    g.lineStyle(Math.max(2, grip * 0.11), 0xecffff, alpha).strokePoints(outline, true);
    g.lineStyle(Math.max(1, grip * 0.07), 0x216cbe, alpha * 0.79).strokePoints([heel, ridge, tip]);
    g.fillStyle(0xaaf6ff, alpha).fillCircle(from.x, from.y, grip * 0.57);
  }

  private release(p: Pattern, aim: Point, dt: number) {
    const from = this.origin(p.kind);
    const { width, height } = this.scene.scale;
    const to = this.lane(from, aim);
    if (p.kind === 'volcano') {
      this.blasts.push({ kind: p.kind, from, to, side: p.side, radius: 9,
        ttl: VOLCANO_FLIGHT + (dt + p.wait), hit: p.hit });
      if (p.count % 3 === 1) this.audio.playShoot();
      return;
    }
    if (p.kind === 'missiles') {
      const targets = this.host.targets();
      const player = targets[p.count % Math.max(1, targets.length)] ?? aim;
      const angle = Math.atan2(player.y - from.y, player.x - from.x) + Math.sin(p.count * 2.4) * 0.17;
      this.missiles.push({ ...from, vx: Math.cos(angle) * 730, vy: Math.sin(angle) * 730, radius: 10, ttl: 2.2, kind: 'missiles' });
      if (p.count % 3 === 0) this.audio.playShoot();
      return;
    }
    const strike = p.kind === 'thunder' ? {
      x: Phaser.Math.Clamp(aim.x + Math.cos(p.count * 2.6) * (4 - p.count) * 22, 24, width - 24),
      y: Phaser.Math.Clamp(aim.y + Math.sin(p.count * 2.6) * (4 - p.count) * 19, 45, height - 24),
    } : to;
    const radius = p.kind === 'mega' ? 62 : p.kind === 'buster' ? 43 : p.kind === 'thunder' ? 34 : 10;
    this.blasts.push({ kind: p.kind, from, to: strike, side: p.side, radius, ttl: p.kind === 'mega' ? 0.43 : p.kind === 'sword' ? SWORD_SWING : 0.21, hit: new Set() });
    if (p.kind === 'thunder') {
      for (let i = 0; i < 14; i++) {
        const angle = i * Math.PI * 2 / 14;
        this.missiles.push({ ...strike, vx: Math.cos(angle) * 275, vy: Math.sin(angle) * 275, radius: 4, ttl: 0.68, kind: 'thunder' });
      }
    }
    if (p.kind === 'buster' || p.kind === 'mega') {
      this.scene.cameras.main.shake(390, p.kind === 'mega' ? 0.024 : 0.019);
      this.audio.playExplosion();
    } else this.audio.playShoot();
  }
}
