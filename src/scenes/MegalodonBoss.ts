import Phaser from 'phaser';
import type { GameAudio } from '../audio/GameAudio';
import { MEGALODON, MEGALODON_LOOT, escapedMegalodon, harvestMegalodon, newMegalodon, type MegalodonSave } from '../game/Megalodon';
import { distanceToSegment } from '../game/SubmarineCombat';
import { BOSS_TRACKS } from '../game/ZoneMusic';

type Point = { x: number; y: number };
type Target = Point & { pilot: number };
type Skill = 'smash' | 'devour' | 'ram';
interface Host {
  targets(): Target[];
  mound(): Point;
  damage(pilot: number, amount: number, name: string, bite?: boolean): boolean;
  moveCaptured(point: Point): void;
  stopInput(): void;
  notice(message: string): void;
  harvestButton(visible: boolean): void;
  loot(item: string): void;
  save(): void;
}
interface Attack {
  skill: Skill;
  windup: number;
  remaining: number;
  facing: number;
  aim: Point;
  velocity: Point;
  hit: Set<number>;
}
const ART = 'megalodon';
const UPPER = 'megalodon-upper';
const LOWER = 'megalodon-lower';
const JAW_PIVOT = { x: 0.174, y: 0.689 };
const LOWER_OUTLINE = [[0.055, 0.690], [0.083, 0.683], [0.111, 0.625], [0.134, 0.625],
  [0.163, 0.601], [0.189, 0.614], [0.211, 0.735], [0.181, 0.812], [0.060, 0.810], [0.046, 0.744]] as const;
const SKILLS: readonly Skill[] = ['smash', 'devour', 'ram'];
const LABELS: Record<Skill, string> = { smash: '투스 스메싱', devour: '포식', ram: '몸통 박치기' };
const WINDUP: Record<Skill, number> = { smash: 0.78, devour: 0.83, ram: 1.23 };
const ENTRANCE = 2.1;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const direction = (a: Point, b: Point) => {
  const length = Math.max(1, distance(a, b));
  return { x: (b.x - a.x) / length, y: (b.y - a.y) / length };
};

export class MegalodonBoss {
  private state = newMegalodon();
  private active = false;
  private position: Point = { x: 0, y: 0 };
  private facing = -1;
  private intro = 0;
  private delay = 1;
  private clock = 0;
  private index = 0;
  private attack?: Attack;
  private grip?: { elapsed: number; interval: number; presses: number };
  private root?: Phaser.GameObjects.Container;
  private body?: Phaser.GameObjects.Image;
  private jaw?: Phaser.GameObjects.Image;
  private gfx?: Phaser.GameObjects.Graphics;
  private text?: Phaser.GameObjects.Text;
  private prompt?: Phaser.GameObjects.Text;

  constructor(private readonly scene: Phaser.Scene, private readonly audio: GameAudio, private readonly host: Host) {}

  static preload(scene: Phaser.Scene) { scene.load.image(ART, 'assets/boss/megalodon.webp'); }

  snapshot() { return { ...this.state }; }
  load(save?: MegalodonSave) { this.state = save ? { ...save } : newMegalodon(); }
  get holdingPlayer() { return this.active && this.grip !== undefined; }
  get exitLocked() { return this.active && (this.intro > 0 || this.holdingPlayer); }

  enter() {
    if (this.active) return;
    this.active = true;
    this.clock = this.index = 0;
    this.delay = 1.35;
    this.facing = -1;
    this.position = this.state.phase === 'corpse' ? this.corpsePosition() : this.entrancePosition(1);
    this.prepareJaw();
    const add = this.scene.add;
    this.body = add.image(0, 0, UPPER);
    this.jaw = add.image(0, 0, LOWER).setOrigin(JAW_PIVOT.x, JAW_PIVOT.y);
    this.root = add.container(0, 0, [this.body, this.jaw]).setDepth(10);
    this.gfx = add.graphics().setDepth(17);
    const style = { fontFamily: 'system-ui, sans-serif', color: '#edf5ff', backgroundColor: '#081c2c', padding: { x: 7, y: 4 } };
    this.text = add.text(0, 0, '', { ...style, fontSize: '14px' }).setOrigin(0.5).setDepth(29);
    this.prompt = add.text(0, 0, '', { ...style, fontSize: '13px', align: 'center' }).setOrigin(0.5).setDepth(40);
    if (this.state.phase === 'fight') this.startEntrance();
    this.layout();
  }

  private prepareJaw() {
    const textures = this.scene.textures;
    if (textures.exists(LOWER) && textures.exists(UPPER)) return;
    const source = textures.get(ART).getSourceImage() as HTMLImageElement;
    for (const key of [UPPER, LOWER]) {
      const canvas = textures.createCanvas(key, source.width, source.height);
      if (!canvas) continue;
      const ctx = canvas.context;
      ctx.drawImage(source, 0, 0);
      ctx.globalCompositeOperation = key === UPPER ? 'destination-out' : 'destination-in';
      ctx.beginPath();
      LOWER_OUTLINE.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x * source.width, y * source.height);
        else ctx.lineTo(x * source.width, y * source.height);
      });
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      canvas.refresh();
    }
  }

  leave() {
    if (!this.active) return;
    if (this.state.phase === 'fight') this.audio.setBossMusic(null);
    this.active = false;
    this.attack = this.grip = undefined;
    this.intro = 0;
    this.host.harvestButton(false);
    for (const object of [this.root, this.text, this.prompt, this.gfx]) object?.destroy();
    this.root = this.body = this.jaw = this.text = this.prompt = this.gfx = undefined;
  }

  private width() {
    const { width, height } = this.scene.scale;
    return Math.min(width * 0.72, height * 1.33, 720);
  }

  private entrancePosition(progress: number): Point {
    const { width, height } = this.scene.scale;
    const t = Phaser.Math.Clamp(progress, 0, 1);
    return { x: Phaser.Math.Linear(width + this.width() * 0.54, width * 0.72, Phaser.Math.Easing.Cubic.Out(t)), y: height * 0.52 };
  }

  private corpsePosition(): Point {
    return { x: this.scene.scale.width * 0.62, y: this.scene.scale.height * 0.73 };
  }

  private startEntrance() {
    const firstEncounter = this.state.phase === 'idle';
    this.state.phase = 'fight';
    this.intro = ENTRANCE;
    this.position = this.entrancePosition(0);
    this.scene.cameras.main.shake(1050, 0.027);
    this.audio.setBossMusic(BOSS_TRACKS.megalodon);
    this.host.notice('사체더미 너머에서 메갈로돈이 나타났다!');
    if (firstEncounter) this.host.save();
  }

  private nearMound(player: Point) {
    const { width, height } = this.scene.scale;
    const mound = this.host.mound();
    return Math.hypot((player.x - mound.x) / Math.min(width * 0.23, 155),
      (player.y - mound.y) / Math.min(height * 0.26, 145)) <= 1;
  }

  private mouth(): Point {
    const width = this.width();
    return { x: this.position.x + this.facing * width * 0.397, y: this.position.y + width * 0.058 };
  }

  private nearCorpse() {
    const p = this.host.targets()[0];
    const width = this.width();
    return !!p && this.state.phase === 'corpse' &&
      distanceToSegment(p.x, p.y, this.position.x - width * 0.39, this.position.y,
        this.position.x + width * 0.39, this.position.y) < width * 0.1 + 50;
  }

  tryHarvest() {
    if (!this.active || this.state.phase !== 'corpse') return;
    if (!this.nearCorpse()) { this.host.notice('메갈로돈 사체에 더 가까이 가야 갈무리할 수 있어요.'); return; }
    const item = harvestMegalodon(this.state);
    if (!item) return;
    this.host.loot(item);
    this.audio.playCollect();
    this.host.notice(`${item} 획득 · 갈무리 ${this.state.harvested}/${MEGALODON_LOOT.length}`);
    this.host.save();
    this.layout();
  }

  escapePress() {
    if (!this.grip) return;
    this.grip.presses++;
    if (!escapedMegalodon(this.grip.presses)) return;
    this.grip = undefined;
    this.delay = 1.55;
    this.host.notice('메갈로돈의 턱에서 빠져나왔어요!');
  }

  hitSegment(ax: number, ay: number, bx: number, by: number, radius: number, damage: number) {
    if (!this.active || this.intro > 0 || this.state.phase !== 'fight' || !Number.isFinite(damage) || damage <= 0) return false;
    const width = this.width();
    const { x, y } = this.position;
    const rx = width * 0.48 + radius;
    const ry = width * 0.109 + radius;
    if (distanceToSegment(0, 0, (ax - x) / rx, (ay - y) / ry, (bx - x) / rx, (by - y) / ry) > 1) return false;
    this.state.hp = Math.max(0, this.state.hp - damage);
    this.audio.playHit();
    if (this.state.hp === 0) {
      this.state.phase = 'corpse';
      this.position = this.corpsePosition();
      this.attack = this.grip = undefined;
      this.audio.setBossMusic(null);
      this.audio.playBossVictory();
      this.host.notice('메갈로돈 격파! 사체 가까이에서 갈무리하세요.');
      this.host.save();
    }
    return true;
  }

  layout() {
    if (!this.active) return;
    if (this.state.phase === 'corpse') this.position = this.corpsePosition();
    else if (this.intro > 0) this.position = this.entrancePosition(1 - this.intro / ENTRANCE);
    else if (this.state.phase === 'fight') this.clampPosition();
    this.draw();
  }

  update(dt: number, rawDt: number) {
    if (!this.active) return;
    this.clock += dt;
    const host = this.host.targets()[0];
    if (this.state.phase === 'idle' && host && this.nearMound(host)) this.startEntrance();
    else if (this.state.phase === 'fight') {
      if (this.intro > 0) {
        this.intro = Math.max(0, this.intro - rawDt);
        this.position = this.entrancePosition(1 - this.intro / ENTRANCE);
      } else if (this.grip) this.updateGrip(rawDt);
      else this.updateFight(dt);
    }
    if (this.active) this.draw();
  }

  private updateGrip(dt: number) {
    const grip = this.grip!;
    grip.elapsed += dt;
    grip.interval -= dt;
    const mouth = this.mouth();
    this.host.moveCaptured({ x: mouth.x + Math.sin(grip.elapsed * 33) * 12,
      y: mouth.y + Math.sin(grip.elapsed * 27) * 15 });
    if (grip.interval <= 0) {
      grip.interval += 1;
      if (!this.host.damage(0, MEGALODON.attack / 4, LABELS.devour, true)) return;
    }
    if (grip.elapsed >= MEGALODON.gripSeconds) this.grip = undefined;
  }

  private updateFight(dt: number) {
    const targets = this.host.targets();
    const player = targets[0];
    if (!player) return;
    if (!this.attack) {
      const target = targets[this.index % targets.length];
      const aim = direction(this.position, target);
      if (Math.abs(target.x - this.position.x) > this.width() * 0.17) this.facing = target.x < this.position.x ? -1 : 1;
      const goal = { x: target.x - this.facing * this.width() * 0.43, y: target.y };
      const drift = direction(this.position, goal);
      const step = Math.min(distance(this.position, goal), 58 * dt);
      this.position.x += drift.x * step;
      this.position.y += drift.y * step;
      this.clampPosition();
      this.delay -= dt;
      if (this.delay > 0) return;
      const skill = SKILLS[this.index++ % SKILLS.length];
      const victim = skill === 'devour' ? player : target;
      const facing = victim.x < this.position.x ? -1 : victim.x > this.position.x ? 1 : (aim.x < 0 ? -1 : 1);
      this.attack = { skill, aim: victim, windup: WINDUP[skill], remaining: 0, facing, velocity: { x: 0, y: 0 }, hit: new Set() };
      this.facing = facing;
      return;
    }

    const attack = this.attack;
    if (attack.windup > 0) {
      attack.windup -= dt;
      if (attack.windup > 0) return;
      const mouth = this.mouth();
      const goal = attack.skill === 'ram' ? attack.aim : { x: attack.aim.x - attack.facing * this.width() * 0.36, y: attack.aim.y - this.width() * 0.05 };
      const aim = direction(this.position, goal);
      const { width, height } = this.scene.scale;
      const speed = attack.skill === 'ram' ? Math.max(390, Math.hypot(width, height) * 0.55) : attack.skill === 'devour' ? 255 : 130;
      attack.velocity = { x: aim.x * speed, y: aim.y * speed };
      attack.remaining = attack.skill === 'ram' ? 0.82 : 0.54;
      this.audio.playShoot();
      if (attack.skill !== 'ram' && distance(player, mouth) <= this.width() * 0.12 + 23) this.hitAndMaybeGrab(player, attack);
      return;
    }
    const before = attack.skill === 'ram' ? { ...this.position } : this.mouth();
    this.position.x += attack.velocity.x * dt;
    this.position.y += attack.velocity.y * dt;
    this.clampPosition();
    const after = attack.skill === 'ram' ? this.position : this.mouth();
    const reach = attack.skill === 'ram' ? this.width() * 0.135 + 17 : this.width() * 0.095 + 20;
    for (const target of targets) {
      if (!this.active || this.grip) return;
      const bodyOffset = attack.skill === 'ram' ? Phaser.Math.Clamp(target.x - after.x, -this.width() * 0.40, this.width() * 0.40) : 0;
      if (distanceToSegment(target.x - bodyOffset, target.y, before.x, before.y, after.x, after.y) <= reach) this.hitAndMaybeGrab(target, attack);
    }
    if (!this.active || this.grip) return;
    attack.remaining -= dt;
    if (attack.remaining <= 0) {
      this.attack = undefined;
      this.delay = 1.3;
    }
  }

  private hitAndMaybeGrab(target: Target, attack: Attack) {
    if (attack.hit.has(target.pilot)) return;
    attack.hit.add(target.pilot);
    if (attack.skill === 'devour' && target.pilot === 0) {
      if (!this.host.damage(0, MEGALODON.attack / 4, LABELS.devour)) return;
      this.attack = undefined;
      this.delay = 1.55;
      this.grip = { elapsed: 0, interval: 1, presses: 0 };
      this.host.stopInput();
      this.host.notice('포식에 붙잡혔어요! 발사 버튼을 4번 눌러 탈출하세요.');
    } else this.host.damage(target.pilot, MEGALODON.attack, LABELS[attack.skill]);
  }

  private clampPosition() {
    const { width, height } = this.scene.scale;
    const size = this.width();
    this.position.x = Phaser.Math.Clamp(this.position.x, size * 0.34, width - size * 0.34);
    this.position.y = Phaser.Math.Clamp(this.position.y, Math.min(72, height * 0.25), height - size * 0.12 - 20);
  }

  private draw() {
    const g = this.gfx?.clear();
    if (!g || !this.root || !this.body || !this.jaw) return;
    const { width, height } = this.scene.scale;
    const size = this.width();
    const spriteHeight = size * this.body.height / this.body.width;
    const corpse = this.state.phase === 'corpse';
    const fighting = this.state.phase === 'fight';
    this.root.setVisible(fighting || corpse).setPosition(this.position.x, this.position.y)
      .setScale(this.facing === 1 ? -1 : 1, 1).setAlpha(corpse ? 0.68 : 1);
    this.body.setDisplaySize(size, spriteHeight);
    this.jaw.setDisplaySize(size, spriteHeight);
    const attack = this.attack;
    const biting = this.grip || attack && attack.windup <= 0 && attack.skill !== 'ram';
    const preparing = attack && attack.windup > 0 && attack.skill !== 'ram';
    const swing = biting ? Math.sin(this.clock * (this.grip ? 31 : 22)) : 0;
    const pitch = biting ? swing * 0.065 : 0;
    const px = (JAW_PIVOT.x - 0.5) * size;
    const py = (JAW_PIVOT.y - 0.5) * spriteHeight;
    this.body.setRotation(pitch).setTint(corpse ? 0x6b8192 : 0xffffff);
    this.jaw.setPosition(px * Math.cos(pitch) - py * Math.sin(pitch), px * Math.sin(pitch) + py * Math.cos(pitch))
      .setRotation(pitch + (biting ? -0.24 - swing * 0.28 : preparing ? -0.13 : 0))
      .setTint(corpse ? 0x6b8192 : 0xffffff);

    let caption = '';
    if (fighting) {
      const bar = Math.min(width * 0.68, 590);
      g.fillStyle(0x1b2736).fillRect((width - bar) / 2, 52, bar, 6);
      g.fillStyle(0xff5a66).fillRect((width - bar) / 2, 52, bar * this.state.hp / MEGALODON.hp, 6);
      caption = `메갈로돈 · ${Math.ceil(this.state.hp)}/${MEGALODON.hp}${attack ? ' · ' + LABELS[attack.skill] : ''}`;
      if (attack && attack.windup > 0) {
        const point = attack.skill === 'ram' ? this.position : this.mouth();
        g.lineStyle(attack.skill === 'ram' ? 6 : 3, 0xff6b51, 0.48).lineBetween(point.x, point.y, attack.aim.x, attack.aim.y);
        g.lineStyle(2, 0xff9a7a, 0.8).strokeCircle(attack.aim.x, attack.aim.y, 16);
      }
    }
    this.text?.setText(caption).setPosition(width / 2, 26).setVisible(caption.length > 0);
    const harvest = this.nearCorpse();
    const prompt = this.grip ? `포식 · 발사 ${this.grip.presses}/${MEGALODON.escapePresses}회` :
      harvest ? `갈무리 ${this.state.harvested}/${MEGALODON_LOOT.length} · G / Xbox Y` : '';
    this.prompt?.setText(prompt).setPosition(width / 2, Math.min(height - 73, this.position.y + size * 0.21)).setVisible(!!prompt);
    this.host.harvestButton(harvest);
  }
}
