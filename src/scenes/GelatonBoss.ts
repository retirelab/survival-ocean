import Phaser from 'phaser';
import type { GameAudio } from '../audio/GameAudio';
import { ENTRANCE_SHIPS } from '../game/BaseEntrance';
import {
  GELATON, GELATON_CHOICES, GELATON_INTRO, GELATON_LOOT, GELATON_OUTRO, GELATON_REPLIES,
  ROLL_VECTORS, SEA_SOUND_RING, newGelaton, rollAtWall,
  type GelatonPoint as Point, type GelatonSave, type RollHeading,
} from '../game/Gelaton';
import { distanceToSegment } from '../game/SubmarineCombat';
import { BOSS_TRACKS } from '../game/ZoneMusic';
import { PortraitDialogue } from './PortraitDialogue';

type Target = Point & { pilot: number };
type Attack = 'spit' | 'laser' | 'dash' | 'roll';
type Mode = 'warehouse' | 'escort';
interface Host {
  targets(): Target[];
  damage(pilot: number, label: string, knockback?: Point): void;
  stopInput(): void;
  notice(text: string): void;
  loot(item: string): void;
  save(): void;
  canWarp(): boolean;
  warp(): void;
}
interface Ally extends Point {
  hp: number;
  cooldown: number;
  attacks: number;
  image: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
}
interface Pattern {
  kind: Attack;
  wait: number;
  target: number;
  aim: Point;
  velocity: Point;
  heading: RollHeading;
  remaining: number;
  hit: Set<number>;
}
interface Shot extends Point {
  velocity: Point;
  ttl: number;
  color: number;
  radius: number;
  damage?: number;
  element?: number;
}
interface Beam {
  from: Point;
  to: Point;
  ttl: number;
  color: number;
  width: number;
  element?: number;
}
const TEXTURE = 'gelaton-fish';
const ATTACKS: readonly Attack[] = ['spit', 'laser', 'dash', 'spit', 'roll'];
const LABELS: Record<Attack, string> = { spit: '절리뱉기', laser: '형광 레이저', dash: '구르기', roll: '젤라톤 롤' };
const WINDUP: Record<Attack, number> = { spit: 0.48, laser: 0.78, dash: 1, roll: 1 };
const MERGE_SECONDS = 2.6;
const ALLY_ID = 10;
const clamp = Phaser.Math.Clamp;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const direction = (from: Point, to: Point) => {
  const length = distance(from, to);
  return length < 1 ? { x: 1, y: 0 } : { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
};

export class GelatonBoss {
  private state = newGelaton();
  private mode?: Mode;
  private allies: Ally[] = [];
  private hp: number = GELATON.hp;
  private position: Point = { x: 0, y: 0 };
  private facing = 1;
  private rotation = 0;
  private time = 0;
  private merge = 0;
  private retreat = 0;
  private delay = 0;
  private attackIndex = 0;
  private volley = 0;
  private pattern?: Pattern;
  private shots: Shot[] = [];
  private beams: Beam[] = [];
  private revive?: { ally: Ally; seconds: number };
  private art?: Phaser.GameObjects.Image;
  private fx?: Phaser.GameObjects.Graphics;
  private hud?: Phaser.GameObjects.Graphics;
  private title?: Phaser.GameObjects.Text;
  private prompt?: Phaser.GameObjects.Text;
  private dialogue?: PortraitDialogue;

  constructor(private readonly scene: Phaser.Scene, private readonly audio: GameAudio, private readonly host: Host) {}

  static preload(scene: Phaser.Scene) { scene.load.image(TEXTURE, 'assets/boss/gelaton-fish.webp'); }

  get following() { return this.state.phase === 'retry'; }
  get talking() { return this.mode === 'warehouse' && (this.state.phase === 'intro' || this.state.phase === 'outro'); }
  get choosing() { return this.talking && this.state.phase === 'intro' && this.state.line === 3 && this.state.choice === undefined; }
  get locksInput() { return this.talking || this.merge > 0; }
  get exitLocked() { return this.locksInput || this.mode === 'warehouse' && (this.state.phase === 'fight' || this.retreat > 0); }
  private get fighting() { return this.mode === 'warehouse' && this.state.phase === 'fight' && this.merge <= 0; }

  snapshot() { return { ...this.state }; }
  load(save?: GelatonSave) { this.state = save ? { ...save } : newGelaton(); }

  enter(mode: Mode) {
    if (this.mode || this.state.phase === 'cleared') return;
    this.mode = mode;
    const add = this.scene.add;
    this.fx = add.graphics().setDepth(16);
    this.hud = add.graphics().setDepth(28);
    const style = { fontFamily: 'system-ui,sans-serif', color: '#e4fbff', backgroundColor: '#072538', padding: { x: 8, y: 5 } };
    this.title = add.text(0, 0, '', { ...style, fontSize: '14px' }).setOrigin(0.5).setDepth(29);
    this.prompt = add.text(0, 0, '', { ...style, fontSize: '13px' }).setOrigin(0.5).setDepth(41);
    this.dialogue = mode === 'warehouse' ? new PortraitDialogue(this.scene) : undefined;
    this.art = add.image(0, 0, TEXTURE).setDepth(9).setVisible(false);
    this.allies = ENTRANCE_SHIPS.map((ship, index) => ({
      ...this.berth(index), hp: GELATON.allyHp, cooldown: 0.8 + index * 0.7, attacks: 0,
      image: add.image(0, 0, `submarine-${ship.ship}`).setDepth(8),
      label: add.text(0, 0, '', { ...style, color: ship.ink, fontSize: '12px', padding: { x: 4, y: 2 } }).setOrigin(0.5).setDepth(27),
    }));
    this.position = this.center();
    if (mode === 'warehouse' && (this.following || this.fighting)) this.beginFight(false);
    this.layout();
  }

  leave() {
    if (!this.mode) return;
    if (this.fighting) this.audio.setBossMusic(null);
    this.mode = undefined;
    for (const ally of this.allies) { ally.image.destroy(); ally.label.destroy(); }
    for (const item of [this.art, this.fx, this.hud, this.prompt, this.title, this.dialogue]) item?.destroy();
    this.art = this.fx = this.hud = this.prompt = this.title = this.dialogue = undefined;
    this.allies = [];
    this.shots = [];
    this.beams = [];
    this.pattern = this.revive = undefined;
    this.merge = this.retreat = this.rotation = 0;
  }

  onPlayerDeath() {
    if (!this.fighting) return;
    this.audio.setBossMusic(null);
    this.state = { ...this.state, phase: 'retry', line: 0 };
  }

  private center() {
    return { x: this.scene.scale.width * 0.42, y: this.scene.scale.height * 0.42 };
  }

  private berth(index: number) {
    const { width, height } = this.scene.scale;
    const player = this.host.targets()[0] ?? { x: width * 0.65, y: height * 0.55 };
    return this.mode === 'escort'
      ? { x: clamp(player.x - 72 - index * 32, 30, width - 30), y: clamp(player.y - 42 + index * 34, 35, height - 35) }
      : { x: width * (0.48 + index * 0.14), y: height * (index === 1 ? 0.62 : 0.69) };
  }

  private beginFight(cinematic: boolean) {
    this.state = { ...this.state, phase: 'fight', line: 0 };
    this.hp = GELATON.hp;
    this.delay = 0.95;
    this.attackIndex = this.volley = 0;
    this.merge = cinematic ? MERGE_SECONDS : 0;
    if (!cinematic) this.audio.setBossMusic(BOSS_TRACKS.gelaton);
  }

  interact() {
    const player = this.host.targets()[0];
    if (!player || this.locksInput) return false;
    if (this.mode === 'escort' && this.host.canWarp() && distance(player, this.allies[0]) <= 95) {
      this.host.warp();
      return true;
    }
    if (this.mode !== 'warehouse' || this.state.phase !== 'idle' ||
        !this.allies.some(ally => distance(player, ally) <= 90)) return false;
    this.state = { ...this.state, phase: 'intro', line: 0 };
    this.host.stopInput();
    this.host.save();
    this.layout();
    return true;
  }

  advance(choice?: 0 | 1) {
    if (!this.talking) return;
    if (this.choosing) {
      if (choice === undefined) return;
      this.state = { ...this.state, choice };
    } else if (this.state.phase === 'intro' && this.state.line === GELATON_INTRO.length - 1) {
      this.host.stopInput();
      this.beginFight(true);
    } else if (this.state.phase === 'outro' && this.state.line === GELATON_OUTRO.length - 1) {
      this.state = { ...this.state, phase: 'cleared', line: 0 };
      this.retreat = 1.9;
      this.host.loot(SEA_SOUND_RING);
      this.host.notice(`${SEA_SOUND_RING} 획득!`);
    } else this.state = { ...this.state, line: this.state.line + 1 };
    this.host.save();
    this.layout();
  }

  handlePointer(x: number, y: number) {
    if (this.locksInput) {
      if (this.choosing) {
        const index = this.dialogue?.choiceAt(x, y);
        if (index === 0 || index === 1) this.advance(index);
      } else if (this.talking && this.dialogue?.contains(x, y)) this.advance();
      return true;
    }
    if (!this.prompt?.visible || !this.prompt.getBounds().contains(x, y)) return false;
    return this.tryHarvest() || this.interact();
  }

  tryHarvest() {
    const player = this.host.targets()[0];
    if (this.mode !== 'warehouse' || this.state.phase !== 'corpse' || !player ||
        distance(player, this.position) > this.radius() + 65) return false;
    const item = GELATON_LOOT[this.state.harvested];
    const harvested = this.state.harvested + 1;
    this.state = { ...this.state, harvested, phase: harvested === GELATON_LOOT.length ? 'outro' : 'corpse' };
    this.host.loot(item);
    this.host.notice(`${item} 획득 · 갈무리 ${harvested}/${GELATON_LOOT.length}`);
    if (this.talking) this.host.stopInput();
    this.host.save();
    this.layout();
    return true;
  }

  hitSegment(ax: number, ay: number, bx: number, by: number, radius: number, damage: number) {
    if (!this.fighting || distanceToSegment(this.position.x, this.position.y, ax, ay, bx, by) > this.radius() + radius) return false;
    this.hitBoss(damage);
    return true;
  }

  private hitBoss(damage: number) {
    if (!this.fighting || !Number.isFinite(damage) || damage <= 0) return;
    this.hp = Math.max(0, this.hp - damage);
    if (this.hp) return;
    this.state = { ...this.state, phase: 'corpse' };
    this.audio.setBossMusic(null);
    this.audio.playExplosion();
    this.host.notice('젤라톤 피쉬 격파! 가까이에서 갈무리하세요.');
    this.pattern = this.revive = undefined;
    this.shots = [];
    this.beams = [];
    this.rotation = 0;
    this.host.save();
  }

  private radius() { return Math.min(this.scene.scale.width * 0.105, this.scene.scale.height * 0.135, 91); }

  layout() {
    if (!this.mode) return;
    const { width, height } = this.scene.scale;
    const radius = this.radius();
    this.position.x = clamp(this.position.x, radius, width - radius);
    this.position.y = clamp(this.position.y, radius, height - radius);
    for (const ally of this.allies) {
      ally.x = clamp(ally.x, 28, width - 28);
      ally.y = clamp(ally.y, 32, height - 27);
    }
    if (this.talking) {
      const { phase, line, choice } = this.state;
      const lines = phase === 'intro' ? GELATON_INTRO : GELATON_OUTRO;
      const [name, text] = lines[line];
      const words = phase !== 'intro' ? text :
        line === 3 ? choice === undefined ? '대사를 선택하세요.' : GELATON_CHOICES[choice] :
        line === 4 && choice !== undefined ? GELATON_REPLIES[choice] : text;
      this.dialogue?.show(name, words, line, lines.length, this.choosing ? GELATON_CHOICES : undefined);
    } else this.dialogue?.hide();
    this.render();
  }

  update(dt: number, rawDt: number, holdingRevive: boolean) {
    if (!this.mode) return;
    this.time += rawDt;
    this.fx?.clear();
    if (this.mode === 'escort') this.followPlayer(dt);
    else if (this.merge > 0) {
      this.merge = Math.max(0, this.merge - rawDt);
      this.drawMerging();
      if (this.merge === 0) {
        this.audio.setBossMusic(BOSS_TRACKS.gelaton);
        this.host.notice('젤라톤 피쉬 출현!');
      }
    } else if (this.fighting) {
      this.updateRevive(rawDt, holdingRevive);
      this.updateAllies(dt);
      this.updateBoss(dt);
      if (!this.mode) return;
      this.updateProjectiles(dt);
      if (!this.mode) return;
    } else if (this.retreat > 0) {
      this.retreat = Math.max(0, this.retreat - rawDt);
      for (const ally of this.allies) ally.x += rawDt * (this.scene.scale.width * 0.65 + 100);
    }
    this.render();
  }

  private followPlayer(dt: number) {
    this.allies.forEach((ally, index) => {
      const berth = this.berth(index);
      ally.image.setFlipX(berth.x >= ally.x);
      const factor = Math.min(1, dt * 4.5);
      ally.x += (berth.x - ally.x) * factor;
      ally.y += (berth.y - ally.y) * factor;
    });
  }

  private drawMerging() {
    const g = this.fx!;
    const progress = 1 - this.merge / MERGE_SECONDS;
    const { width, height } = this.scene.scale;
    const center = this.position;
    for (let i = 0; i < 60; i++) {
      const angle = i * 2.399 + this.time * (0.55 + i % 5 * 0.22);
      const radius = (1 - progress) ** 1.25 * Math.hypot(width, height) * (0.16 + (i % 11) * 0.054);
      const x = center.x + Math.cos(angle) * radius;
      const y = center.y + Math.sin(angle) * radius * 0.72;
      const size = 5 + i % 6;
      g.fillStyle(i % 4 === 0 ? 0xe7ed79 : 0x45f6e9, 0.56).fillEllipse(x, y, size * 1.7, size);
      g.lineStyle(1.5, 0x98fff4, 0.58);
      for (let j = -1; j < 2; j++) g.lineBetween(x + j * 3, y + 3, x + j * 4 + Math.sin(this.time * 12 + i) * 3, y + size + 5);
    }
    g.fillStyle(0x70fff0, progress * 0.32).fillCircle(center.x, center.y, this.radius() * (0.4 + progress));
  }

  private nearbyDowned() {
    const player = this.host.targets()[0];
    return player && this.allies.filter(ally => ally.hp === 0 && distance(player, ally) <= 70)
      .sort((a, b) => distance(player, a) - distance(player, b))[0];
  }

  private updateRevive(dt: number, holding: boolean) {
    const ally = holding ? this.nearbyDowned() : undefined;
    if (!ally) { this.revive = undefined; return; }
    if (this.revive?.ally !== ally) this.revive = { ally, seconds: 0 };
    this.revive.seconds += dt;
    if (this.revive.seconds < GELATON.reviveSeconds) return;
    ally.hp = GELATON.allyHp;
    ally.cooldown = 0.9;
    this.revive = undefined;
    this.audio.playCollect();
    this.host.notice(`${ENTRANCE_SHIPS[this.allies.indexOf(ally)].name} 부활!`);
  }

  private updateAllies(dt: number) {
    const { width, height } = this.scene.scale;
    this.allies.forEach((ally, index) => {
      if (ally.hp <= 0 || !this.fighting) return;
      ally.cooldown -= dt;
      const angle = this.time * (index === 1 ? -0.57 : 0.56) + index * Math.PI * 2 / 3;
      const close = ally.attacks % 2 === 1 && ally.cooldown <= 1.1;
      const orbit = this.radius() + (close ? 36 : 91);
      const goal = { x: clamp(this.position.x + Math.cos(angle) * orbit, 30, width - 30),
        y: clamp(this.position.y + Math.sin(angle) * orbit, 35, height - 30) };
      const move = direction(ally, goal);
      const step = Math.min(distance(ally, goal), 138 * dt);
      ally.x += move.x * step;
      ally.y += move.y * step;
      ally.image.setFlipX(this.position.x < ally.x);
      if (ally.cooldown > 0 || close && distance(ally, this.position) > this.radius() + 68) return;
      const spec = ENTRANCE_SHIPS[index];
      const from = { x: ally.x, y: ally.y };
      ally.cooldown = 2.8 + index * 0.2;
      ally.attacks++;
      if (close) {
        this.beams.push({ from, to: { ...this.position }, ttl: 0.29, color: spec.color, width: index === 1 ? 31 : 19, element: index });
        this.hitBoss(100);
      } else {
        const aim = direction(from, this.position);
        this.shots.push({ ...from, velocity: { x: aim.x * 450, y: aim.y * 450 }, ttl: 0.9, color: spec.color, radius: index === 2 ? 9 : 7, damage: 110, element: index });
      }
    });
  }

  private targets(): Target[] {
    return [...this.host.targets(), ...this.allies.flatMap((ally, index) =>
      ally.hp > 0 ? [{ x: ally.x, y: ally.y, pilot: ALLY_ID + index }] : [])];
  }

  private attackHit(pilot: number, kind: Attack, knockback?: Point) {
    if (pilot >= ALLY_ID) {
      const ally = this.allies[pilot - ALLY_ID];
      if (ally) ally.hp = Math.max(0, ally.hp - GELATON.damage);
    } else this.host.damage(pilot, LABELS[kind], knockback);
  }

  private updateBoss(dt: number) {
    if (!this.fighting) return;
    const targets = this.targets();
    if (!targets.length) return;
    const g = this.fx!;
    const { width, height } = this.scene.scale;
    const pos = this.position;
    if (!this.pattern) {
      this.delay -= dt;
      if (this.delay <= 0) {
        const opponents = targets.filter(target => target.pilot >= ALLY_ID);
        const players = targets.filter(target => target.pilot < ALLY_ID);
        const kind = ATTACKS[this.attackIndex++ % ATTACKS.length];
        const group = this.attackIndex % 3 === 1 || !opponents.length ? players : opponents;
        const target = group[this.volley++ % group.length] ?? targets[0];
        this.pattern = { kind, wait: WINDUP[kind], target: target.pilot, aim: target, velocity: { x: 0, y: 0 }, heading: 0, remaining: 0, hit: new Set() };
      } else {
        const center = this.center();
        pos.x += (center.x + Math.sin(this.time * 0.9) * width * 0.09 - pos.x) * Math.min(1, dt * 1.2);
        pos.y += (center.y + Math.cos(this.time * 1.2) * height * 0.12 - pos.y) * Math.min(1, dt * 1.2);
      }
    }
    const attack = this.pattern;
    if (!attack) return;
    if (attack.wait > 0) {
      attack.wait -= dt;
      if (attack.wait > 0.19 && attack.kind !== 'roll') attack.aim = targets.find(target => target.pilot === attack.target) ?? attack.aim;
      this.facing = attack.aim.x < pos.x ? -1 : 1;
      if (attack.kind === 'dash' || attack.kind === 'roll') {
        this.rotation += dt * 27;
        g.lineStyle(3, 0x72ffde, 0.7).strokeCircle(pos.x, pos.y, this.radius() * 1.22);
      } else {
        const from = this.muzzle(attack.kind);
        const aim = attack.kind === 'laser' ? this.rayEnd(from, attack.aim) : attack.aim;
        g.lineStyle(2, attack.kind === 'laser' ? 0xffef5a : 0x61fbaf, 0.64).lineBetween(from.x, from.y, aim.x, aim.y);
      }
      if (attack.wait > 0) return;
      this.release(attack);
      return;
    }
    attack.remaining -= dt;
    if (attack.kind === 'roll') this.updateRoll(attack, dt);
    else if (attack.kind === 'dash') {
      const from = { ...pos };
      const r = this.radius();
      pos.x = clamp(pos.x + attack.velocity.x * dt, r, width - r);
      pos.y = clamp(pos.y + attack.velocity.y * dt, r, height - r);
      this.rotation += dt * 35;
      this.hitRollPath(attack, from, { ...pos });
    }
    if (this.fighting && attack.remaining <= 0) this.endAttack();
  }

  private muzzle(kind: 'spit' | 'laser') {
    const radius = this.radius();
    return { x: this.position.x + radius * this.facing * (kind === 'laser' ? 0.88 : 1.15),
      y: this.position.y + radius * (kind === 'laser' ? -0.10 : 0.22) };
  }

  private rayEnd(from: Point, target: Point) {
    const aim = direction(from, target);
    const length = Math.hypot(this.scene.scale.width, this.scene.scale.height);
    return { x: from.x + aim.x * length, y: from.y + aim.y * length };
  }

  private release(attack: Pattern) {
    const { width, height } = this.scene.scale;
    this.audio.playShoot();
    if (attack.kind === 'spit' || attack.kind === 'laser') {
      const from = this.muzzle(attack.kind);
      if (attack.kind === 'spit') {
        const angle = Math.atan2(attack.aim.y - from.y, attack.aim.x - from.x);
        for (const offset of [-0.21, 0, 0.21]) this.shots.push({ ...from, ttl: 2.2, color: 0x48ff9c, radius: 11,
          velocity: { x: Math.cos(angle + offset) * 410, y: Math.sin(angle + offset) * 410 } });
        this.endAttack();
      } else {
        const to = this.rayEnd(from, attack.aim);
        this.beams.push({ from, to, ttl: 0.3, color: 0xffed3e, width: 19 });
        for (const target of this.targets()) {
          if (!this.fighting) return;
          if (distanceToSegment(target.x, target.y, from.x, from.y, to.x, to.y) <= 25) this.attackHit(target.pilot, 'laser');
        }
        this.endAttack();
      }
      return;
    }
    const aim = direction(this.position, attack.aim);
    if (attack.kind === 'dash') {
      const speed = Math.max(710, Math.hypot(width, height) * 1.15);
      attack.velocity = { x: aim.x * speed, y: aim.y * speed };
      attack.remaining = 0.51;
    } else {
      attack.heading = Math.abs(aim.x) > Math.abs(aim.y) ? (aim.x >= 0 ? 0 : 2) : aim.y >= 0 ? 1 : 3;
      attack.remaining = 4.5;
    }
  }

  private updateRoll(attack: Pattern, dt: number) {
    const { width, height } = this.scene.scale;
    const r = this.radius();
    const pos = this.position;
    let travel = Math.max(530, Math.hypot(width, height) * 0.85) * dt;
    this.rotation += dt * 30;
    for (let bounce = 0; travel > 0.01 && bounce < 8 && this.fighting; bounce++) {
      const vector = ROLL_VECTORS[attack.heading];
      const from = { ...pos };
      const edge = vector.x > 0 ? width - r - pos.x : vector.x < 0 ? pos.x - r :
        vector.y > 0 ? height - r - pos.y : pos.y - r;
      const step = Math.max(0, Math.min(travel, edge));
      pos.x += vector.x * step;
      pos.y += vector.y * step;
      this.hitRollPath(attack, from, { ...pos });
      travel -= step;
      if (step < edge) break;
      attack.heading = rollAtWall(pos, attack.heading, width, height);
      if (this.fighting) this.beams.push({ from, to: { ...pos }, ttl: 0.2, color: 0x77fff3, width: 12 });
    }
  }

  private hitRollPath(attack: Pattern, from: Point, to: Point) {
    for (const target of this.targets()) {
      if (!this.fighting) return;
      if (attack.hit.has(target.pilot) ||
          distanceToSegment(target.x, target.y, from.x, from.y, to.x, to.y) > this.radius() + 13) continue;
      attack.hit.add(target.pilot);
      this.attackHit(target.pilot, attack.kind, attack.kind === 'roll' ? from : undefined);
    }
  }

  private endAttack() {
    this.pattern = undefined;
    this.rotation = 0;
    this.delay = 0.85;
  }

  private updateProjectiles(dt: number) {
    const g = this.fx!;
    const { width, height } = this.scene.scale;
    for (const shot of this.shots) {
      if (!this.fighting) return;
      const from = { x: shot.x, y: shot.y };
      shot.x += shot.velocity.x * dt;
      shot.y += shot.velocity.y * dt;
      shot.ttl -= dt;
      if (shot.damage !== undefined) {
        if (this.hitSegment(from.x, from.y, shot.x, shot.y, shot.radius, shot.damage)) shot.ttl = 0;
      } else {
        const target = this.targets().find(t => distanceToSegment(t.x, t.y, from.x, from.y, shot.x, shot.y) <= shot.radius + 13);
        if (target) {
          shot.ttl = 0;
          this.attackHit(target.pilot, 'spit');
        }
      }
      if (!this.mode || !this.fighting) return;
      if (shot.ttl > 0) {
        g.lineStyle(shot.radius * 1.6, shot.color, 0.57).lineBetween(from.x, from.y, shot.x, shot.y);
        const r = shot.radius;
        if (shot.element === 1) {
          const aim = direction(from, shot);
          g.fillStyle(0xb5efff).fillTriangle(shot.x + aim.x * r * 2, shot.y + aim.y * r * 2,
            shot.x - aim.y * r, shot.y + aim.x * r, shot.x + aim.y * r, shot.y - aim.x * r);
        } else {
          g.fillStyle(shot.color, 0.82).fillCircle(shot.x, shot.y, r);
          g.fillStyle(0xe4ffff, 0.81).fillCircle(shot.x - 2, shot.y - 2, r * 0.35);
          if (shot.element === 2) g.lineStyle(2, 0xffef8a, 0.86).strokeCircle(shot.x, shot.y, r * 1.43);
        }
      }
    }
    this.shots = this.shots.filter(shot => shot.ttl > 0 && shot.x > -30 && shot.y > -30 && shot.x < width + 30 && shot.y < height + 30);
    for (const beam of this.beams) {
      beam.ttl -= dt;
      if (beam.element !== undefined) {
        this.drawAllySkill(g, beam);
        continue;
      }
      g.lineStyle(beam.width * 2, beam.color, 0.25).lineBetween(beam.from.x, beam.from.y, beam.to.x, beam.to.y);
      g.lineStyle(beam.width, beam.color, 0.88).lineBetween(beam.from.x, beam.from.y, beam.to.x, beam.to.y);
      g.lineStyle(3, 0xf2ffff, 0.96).lineBetween(beam.from.x, beam.from.y, beam.to.x, beam.to.y);
    }
    this.beams = this.beams.filter(beam => beam.ttl > 0);
  }

  private drawAllySkill(g: Phaser.GameObjects.Graphics, beam: Beam) {
    const aim = direction(beam.from, beam.to);
    const size = distance(beam.from, beam.to);
    const alpha = clamp(beam.ttl / 0.29, 0, 1);
    const point = (forward: number, side: number) => ({
      x: beam.from.x + aim.x * forward - aim.y * side, y: beam.from.y + aim.y * forward + aim.x * side,
    });
    if (beam.element === 2) {
      const arc = Array.from({ length: 8 }, (_, i) =>
        point(size * i / 7, i > 0 && i < 7 ? Math.sin(i * 5 + this.time * 40) * 14 : 0));
      g.lineStyle(9, beam.color, alpha * 0.35).strokePoints(arc);
      g.lineStyle(3, 0xfff2a0, alpha).strokePoints(arc);
      return;
    }
    const snow = beam.element === 1;
    const upper = point(size, -beam.width / 2);
    const lower = point(size, beam.width / 2);
    g.fillStyle(beam.color, alpha * 0.35).fillTriangle(beam.from.x, beam.from.y, upper.x, upper.y, lower.x, lower.y);
    for (let i = 0; i < 16; i++) {
      const spread = ((i * 0.618 + this.time * 2.5) % 1);
      const p = point(size * spread, Math.sin(i * 8.7) * beam.width * spread * 0.54);
      g.fillStyle(i % 3 === 0 ? 0xf1ffff : beam.color, alpha * 0.83).fillCircle(p.x, p.y, snow ? 1.7 + i % 3 : 4 + i % 4);
    }
  }

  private render() {
    const { width, height } = this.scene.scale;
    const g = this.hud?.clear();
    const player = this.host.targets()[0];
    if (!g || !player) return;
    const radius = this.radius();
    const merged = 1 - this.merge / MERGE_SECONDS;
    const corpse = this.state.phase === 'corpse';
    const fishVisible = this.fighting || corpse || this.merge > 0;
    const rolling = this.pattern?.kind === 'roll' || this.pattern?.kind === 'dash';
    const fishWidth = radius * (rolling ? 2 : 2.55) * (this.merge > 0 ? Math.max(0.16, merged) : 1);
    this.art?.setVisible(fishVisible).setPosition(this.position.x, this.position.y)
      .setDisplaySize(fishWidth, fishWidth * (rolling ? 0.82 : 0.61)).setFlipX(this.facing < 0)
      .setRotation(this.rotation).setAlpha(corpse ? 0.49 : merged);
    const caption = this.merge > 0 ? '해파리들이 한곳으로 모여든다…' : this.fighting
      ? `젤라톤 피쉬 · ${Math.ceil(this.hp)} / ${GELATON.hp}${this.pattern ? ' · ' + LABELS[this.pattern.kind] : ''}` : '';
    this.title?.setText(caption).setPosition(width / 2, 28).setVisible(caption.length > 0);
    if (this.fighting) {
      const w = Math.min(width * 0.7, 540);
      g.fillStyle(0x10202d).fillRect((width - w) / 2, 46, w, 5);
      g.fillStyle(0xf25576).fillRect((width - w) / 2, 46, w * this.hp / GELATON.hp, 5);
    }
    const showAllies = this.state.phase !== 'cleared' || this.retreat > 0;
    this.allies.forEach((ally, index) => {
      const ship = ENTRANCE_SHIPS[index];
      const size = clamp(width * 0.14, 47, 85);
      ally.image.setVisible(showAllies).setPosition(ally.x, ally.y).setDisplaySize(size, size * 0.59).setAlpha(ally.hp ? 1 : 0.41);
      ally.label.setVisible(showAllies && !this.talking && this.retreat === 0).setPosition(ally.x, ally.y - size * 0.41)
        .setText(this.fighting ? `${ship.name} · ${ally.hp || '전투불능'}` : ship.name);
      if (this.fighting && ally.hp > 0) {
        g.fillStyle(0x132a36).fillRect(ally.x - 20, ally.y + size * 0.32, 40, 4);
        g.fillStyle(ship.color).fillRect(ally.x - 20, ally.y + size * 0.32, 40 * ally.hp / GELATON.allyHp, 4);
      }
    });

    let prompt = '';
    let anchor: Point = player;
    const downed = this.fighting ? this.nearbyDowned() : undefined;
    if (!this.locksInput && this.mode === 'escort' && this.host.canWarp() && distance(player, this.allies[0]) <= 95) {
      prompt = '티가와 난파선 복귀 · V / Xbox A'; anchor = this.allies[0];
    } else if (this.state.phase === 'idle') {
      const ally = this.allies.find(p => distance(player, p) <= 90);
      if (ally) { prompt = '말걸기 · V / Xbox A'; anchor = ally; }
    } else if (corpse && distance(player, this.position) <= radius + 65) {
      prompt = `갈무리 ${this.state.harvested}/3 · G / Xbox Y`; anchor = this.position;
    } else if (downed) {
      prompt = `부활 · H / Xbox A 길게 ${(this.revive?.seconds ?? 0).toFixed(1)}/10초`;
      anchor = downed;
    }
    this.prompt?.setText(prompt).setVisible(prompt.length > 0);
    if (prompt && this.prompt) this.prompt.setPosition(clamp(anchor.x, this.prompt.width / 2 + 5, width - this.prompt.width / 2 - 5),
      clamp(anchor.y + 48, 60, height - 28));
  }
}
