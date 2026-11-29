import Phaser from 'phaser';
import type { GameAudio } from '../audio/GameAudio';
import { BOSS_TRACKS } from '../game/ZoneMusic';
import { distanceToSegment } from '../game/SubmarineCombat';
import {
  ENTRANCE_INTRO, ENTRANCE_OUTRO, ENTRANCE_SHIPS, ENTRANCE_SHIP_ATTACK, ENTRANCE_SHIP_HP,
  advanceBaseEntrance, damageEntranceShip, newBaseEntrance, type BaseEntranceSave,
} from '../game/BaseEntrance';

type Point = { x: number; y: number };
type Target = Point & { pilot: number };
type Hazard = 'fire' | 'snow' | 'shock';
interface Host {
  door(): Point;
  targets(): Target[];
  damage(pilot: number, amount: number, label: string, hazard?: Hazard): void;
  stopInput(): void;
  phaseChanged(): void;
}
interface Aim extends Point { length: number; width: number; nearby: boolean; remaining: number }
interface Enemy {
  image: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  cooldown: number;
  aim?: Aim;
}
interface Shot extends Point {
  vx: number; vy: number; radius: number; life: number; element: number;
}
const DEPLOY_SECONDS = 0.9;
const RETREAT_SECONDS = 1.5;
const CLOSE_RANGE = 158;
const PLAYER_RADIUS = 15;

export class BaseEntranceBoss {
  private state = newBaseEntrance();
  private active = false;
  private ships: Enemy[] = [];
  private elapsed = 0;
  private retreat = 0;
  private shots: Shot[] = [];
  private blasts = new Set<Phaser.GameObjects.Graphics>();
  private fx?: Phaser.GameObjects.Graphics;
  private bars?: Phaser.GameObjects.Graphics;
  private prompt?: Phaser.GameObjects.Text;
  private dialogue?: Phaser.GameObjects.Text;
  private next?: Phaser.GameObjects.Text;

  constructor(private readonly scene: Phaser.Scene, private readonly audio: GameAudio, private readonly host: Host) {}
  get talking() { return this.active && (this.state.phase === 'intro' || this.state.phase === 'outro'); }
  get exitLocked() { return this.retreat > 0; }

  snapshot(): BaseEntranceSave { return { ...this.state, hp: [...this.state.hp] }; }

  load(state?: BaseEntranceSave) {
    this.state = state ? { ...state, hp: [...state.hp] } : newBaseEntrance();
  }

  enter() {
    this.active = true;
    this.elapsed = this.state.phase === 'fight' ? DEPLOY_SECONDS : 0;
    this.fx = this.scene.add.graphics().setDepth(8);
    this.bars = this.scene.add.graphics().setDepth(24);
    const style = { fontFamily: 'system-ui, sans-serif', color: '#e0f2fe', padding: { x: 10, y: 7 } };
    this.prompt = this.scene.add.text(0, 0, '엿듣기 (F / V / A)', {
      ...style, fontSize: '15px', backgroundColor: '#124154', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(40);
    this.dialogue = this.scene.add.text(0, 0, '', {
      ...style, fontSize: '17px', backgroundColor: '#06131f', lineSpacing: 6,
    }).setOrigin(0.5, 1).setDepth(71);
    this.next = this.scene.add.text(0, 0, '다음 ▶  F / A', {
      ...style, fontSize: '14px', backgroundColor: '#155e75', fontStyle: 'bold',
    }).setOrigin(0.5, 1).setDepth(72);
    this.ships = ENTRANCE_SHIPS.map((spec, index) => ({
      image: this.scene.add.image(0, 0, `submarine-${spec.ship}`).setDepth(6),
      label: this.scene.add.text(0, 0, '', { ...style, color: spec.ink, fontSize: '13px',
        backgroundColor: '#071623', padding: { x: 5, y: 2 } }).setOrigin(0.5).setDepth(25),
      cooldown: 0.8 + index * 0.76,
    }));
    if (this.state.phase === 'fight') this.audio.setBossMusic(BOSS_TRACKS.baseEntrance);
    this.layout();
  }

  leave() {
    if (!this.active) return;
    this.active = false;
    if (this.state.phase === 'fight') this.audio.setBossMusic(null);
    for (const ship of this.ships) { ship.image.destroy(); ship.label.destroy(); }
    for (const object of [this.fx, this.bars, this.prompt, this.dialogue, this.next]) object?.destroy();
    this.fx = this.bars = this.prompt = this.dialogue = this.next = undefined;
    this.ships = [];
    this.retreat = 0;
    this.shots = [];
    this.clearBlasts();
  }

  private nearDoor() {
    const player = this.host.targets()[0];
    const door = this.host.door();
    return !!player && Math.hypot(player.x - door.x, player.y - door.y) <= Math.min(130, this.scene.scale.width * 0.31);
  }

  interact() {
    if (!this.active || (!this.talking && (this.state.phase !== 'idle' || !this.nearDoor()))) return false;
    const previous = this.state.phase;
    this.state = advanceBaseEntrance(this.state);
    if (this.state.phase !== previous) this.host.stopInput();
    if (this.state.phase === 'fight') {
      this.elapsed = 0;
      this.audio.setBossMusic(BOSS_TRACKS.baseEntrance);
    } else if (this.state.phase === 'cleared') {
      this.retreat = RETREAT_SECONDS;
    }
    this.layout();
    if (this.state.phase !== previous) this.host.phaseChanged();
    return true;
  }

  handlePointer(x: number, y: number) {
    if (this.talking) {
      if (this.next?.getBounds().contains(x, y) || this.dialogue?.getBounds().contains(x, y)) this.interact();
      return true;
    }
    return Boolean(this.prompt?.visible && this.prompt.getBounds().contains(x, y) && this.interact());
  }

  layout() {
    if (!this.active) return;
    const { width, height } = this.scene.scale;
    const door = this.host.door();
    this.prompt?.setPosition(Phaser.Math.Clamp(door.x, 77, width - 77), Math.max(105, door.y - 75))
      .setVisible(this.state.phase === 'idle' && this.nearDoor());
    this.next?.setPosition(width / 2, height - 28).setVisible(this.talking);
    this.dialogue?.setVisible(this.talking);
    if (this.talking) {
      const lines = this.state.phase === 'intro' ? ENTRANCE_INTRO : ENTRANCE_OUTRO;
      const [speaker, words] = lines[this.state.line];
      const ink = ENTRANCE_SHIPS.find(ship => ship.name === speaker)?.ink ?? '#e0f2fe';
      this.dialogue?.setColor(ink).setWordWrapWidth(Math.min(680, width - 42))
        .setText(`${speaker}\n${words}\n${this.state.line + 1} / ${lines.length}`)
        .setPosition(width / 2, height - 75);
    }
    this.layoutShips();
  }

  private layoutShips() {
    const { width, height } = this.scene.scale;
    const show = this.state.phase === 'fight' || this.state.phase === 'outro' || this.retreat > 0;
    const door = this.host.door();
    this.bars?.clear();
    this.ships.forEach(({ image, label }, index) => {
      image.setVisible(show);
      label.setVisible(show && this.retreat === 0);
      if (!show) return;
      const hp = this.state.hp[index];
      const available = hp > 0 && this.state.phase === 'fight';
      const entry = Phaser.Math.Clamp(this.elapsed / DEPLOY_SECONDS, 0, 1);
      const flight = this.retreat > 0 ? 1 - this.retreat / RETREAT_SECONDS : 0;
      const size = Phaser.Math.Clamp(width * 0.20, 62, 120);
      const x = Phaser.Math.Linear(door.x, width * (0.39 + (index % 2) * 0.17), entry) +
        (available ? Math.sin(this.elapsed * 0.95 + index * 1.9) * width * 0.038 : 0) + flight * width * 0.85;
      const y = Phaser.Math.Linear(door.y, height * (0.29 + index * 0.21), entry) +
        (available ? Math.sin(this.elapsed * 1.38 + index) * 9 : 0) + flight * (index - 1) * 55;
      image.setPosition(x, y).setDisplaySize(size, size * 76 / 128).setAlpha(available || this.retreat > 0 ? 1 : 0.59);
      const status = available ? `${Math.ceil(hp)} / ${ENTRANCE_SHIP_HP}` : '격파';
      label.setPosition(x, y - size * 0.44 - 7).setText(`${ENTRANCE_SHIPS[index].name} · ${status}`);
      if (this.retreat > 0) { image.setFlipX(false); return; }
      const barY = y - size * 0.44 + 6;
      this.bars?.fillStyle(0x061320, 0.92).fillRoundedRect(x - size / 2, barY, size, 5, 2);
      if (hp > 0) this.bars?.fillStyle(ENTRANCE_SHIPS[index].color).fillRoundedRect(x - size / 2, barY, size * hp / ENTRANCE_SHIP_HP, 5, 2);
    });
  }

  hitSegment(ax: number, ay: number, bx: number, by: number, radius: number, damage: number) {
    if (!this.active || this.state.phase !== 'fight' || this.elapsed < DEPLOY_SECONDS) return false;
    const length = Math.hypot(bx - ax, by - ay) || 1;
    const hit = this.ships.map(({ image }, index) => ({
      index, distance: ((image.x - ax) * (bx - ax) + (image.y - ay) * (by - ay)) / length,
      touches: this.state.hp[index] > 0 && distanceToSegment(image.x, image.y, ax, ay, bx, by) <= image.displayWidth * 0.34 + radius,
    })).filter(target => target.touches).sort((a, b) => a.distance - b.distance)[0];
    if (!hit) return false;
    const next = damageEntranceShip(this.state, hit.index, damage);
    if (next === this.state) return false;
    this.state = next;
    if (next.hp[hit.index] === 0) {
      this.ships[hit.index].aim = undefined;
      this.audio.playExplosion();
    } else {
      this.audio.playHit();
    }
    if (next.phase === 'outro') {
      this.shots = [];
      this.fx?.clear();
      this.clearBlasts();
      this.audio.setBossMusic(null);
      this.host.stopInput();
      this.layout();
      this.host.phaseChanged();
    }
    return true;
  }

  update(dt: number) {
    if (!this.active) return;
    if (this.retreat > 0) {
      this.retreat = Math.max(0, this.retreat - dt);
      this.layoutShips();
      return;
    }
    if (this.state.phase === 'idle') { this.layout(); return; }
    if (this.state.phase !== 'fight') return;
    this.elapsed += dt;
    this.layoutShips();
    if (this.elapsed < DEPLOY_SECONDS) return;

    const g = this.fx!;
    g.clear();
    for (const [index, ship] of this.ships.entries()) {
      if (!this.active) return;
      if (this.state.hp[index] <= 0) continue;
      const origin = ship.image;
      const target = this.host.targets().sort((a, b) => Math.hypot(a.x - origin.x, a.y - origin.y) - Math.hypot(b.x - origin.x, b.y - origin.y))[0];
      if (!target) continue;
      origin.setFlipX(target.x < origin.x);
      if (ship.aim) {
        ship.aim.remaining -= dt;
        if (ship.aim.remaining <= 0) {
          this.attack(index, ship, ship.aim);
          ship.aim = undefined;
          ship.cooldown = 2.05 + index * 0.25;
        } else {
          this.drawWarning(ship, index, ship.aim);
        }
        continue;
      }
      ship.cooldown -= dt;
      if (ship.cooldown > 0) continue;
      const dx = target.x - origin.x, dy = target.y - origin.y;
      const distance = Math.hypot(dx, dy);
      const nearby = distance <= CLOSE_RANGE;
      ship.aim = {
        x: distance ? dx / distance : 1, y: distance ? dy / distance : 0, nearby,
        length: index === 1 ? 134 : 154, width: index === 1 ? 78 : 32, remaining: nearby ? 0.57 : 0.38,
      };
    }
    if (this.active) this.updateShots(dt);
  }

  private drawWarning(ship: Enemy, index: number, aim: Aim) {
    const { x, y } = ship.image;
    const g = this.fx!;
    const { color, close, shot } = ENTRANCE_SHIPS[index];
    ship.label.setText(`${ENTRANCE_SHIPS[index].name} · ${aim.nearby ? close : shot}`);
    g.lineStyle(2, color, 0.64);
    if (aim.nearby && index === 2) g.strokeCircle(x, y, CLOSE_RANGE);
    else if (aim.nearby) this.drawCone(x, y, aim, color, 0.17);
    else g.lineBetween(x, y, x + aim.x * 84, y + aim.y * 84);
  }

  private drawCone(x: number, y: number, aim: Aim, color: number, alpha: number) {
    const ax = x + aim.x * aim.length;
    const ay = y + aim.y * aim.length;
    this.fx?.fillStyle(color, alpha).fillTriangle(x, y, ax - aim.y * aim.width, ay + aim.x * aim.width,
      ax + aim.y * aim.width, ay - aim.x * aim.width);
  }

  private attack(index: number, ship: Enemy, aim: Aim) {
    const { x, y } = ship.image;
    const spec = ENTRANCE_SHIPS[index];
    this.audio.playShoot();
    if (!aim.nearby) {
      const speed = [325, 390, 475][index];
      this.shots.push({ x: x + aim.x * 31, y: y + aim.y * 31, vx: aim.x * speed, vy: aim.y * speed,
        radius: [14, 10, 12][index], life: 3.2, element: index });
      return;
    }
    const blast = this.scene.add.graphics().setDepth(13);
    if (index === 2) {
      blast.fillStyle(spec.color, 0.24).fillCircle(x, y, CLOSE_RANGE);
      blast.lineStyle(6, 0xfef08a, 0.9).strokeCircle(x, y, CLOSE_RANGE);
      for (let i = 0; i < 9; i++) {
        const angle = i * Math.PI * 2 / 9;
        blast.lineBetween(x + Math.cos(angle) * 27, y + Math.sin(angle) * 27,
          x + Math.cos(angle + 0.15) * CLOSE_RANGE, y + Math.sin(angle + 0.15) * CLOSE_RANGE);
      }
    } else {
      const end = { x: x + aim.x * aim.length, y: y + aim.y * aim.length };
      blast.fillStyle(spec.color, 0.48).fillTriangle(x, y, end.x - aim.y * aim.width, end.y + aim.x * aim.width,
        end.x + aim.y * aim.width, end.y - aim.x * aim.width);
      for (let i = 0; i < 15; i++) {
        const d = (i % 7 + 1) / 8;
        const side = Math.sin(i * 3.1) * aim.width * d;
        blast.fillStyle(index === 1 ? 0xd9f4ff : 0xffd183, 0.72)
          .fillCircle(x + aim.x * aim.length * d - aim.y * side, y + aim.y * aim.length * d + aim.x * side, 2 + i % 3);
      }
    }
    this.blasts.add(blast);
    this.scene.tweens.add({ targets: blast, alpha: 0, duration: 310, onComplete: () => {
      this.blasts.delete(blast);
      blast.destroy();
    } });
    for (const target of this.host.targets()) {
      if (!this.active) break;
      const dx = target.x - x, dy = target.y - y;
      const along = dx * aim.x + dy * aim.y;
      const across = Math.abs(dx * aim.y - dy * aim.x);
      const hit = index === 2 ? Math.hypot(dx, dy) <= CLOSE_RANGE + PLAYER_RADIUS
        : along >= -PLAYER_RADIUS && along <= aim.length + PLAYER_RADIUS &&
          across <= PLAYER_RADIUS + Math.max(0, along) / aim.length * aim.width;
      if (hit) this.host.damage(target.pilot, ENTRANCE_SHIP_ATTACK, spec.close, index === 1 ? 'snow' : index === 2 ? 'shock' : 'fire');
    }
  }

  private clearBlasts() {
    for (const blast of this.blasts) {
      this.scene.tweens.killTweensOf(blast);
      blast.destroy();
    }
    this.blasts.clear();
  }

  private updateShots(dt: number) {
    const g = this.fx!;
    const { width, height } = this.scene.scale;
    const remaining = this.shots.filter(shot => {
      if (!this.active) return false;
      const old = { x: shot.x, y: shot.y };
      shot.x += shot.vx * dt;
      shot.y += shot.vy * dt;
      shot.life -= dt;
      const target = this.host.targets().find(p => distanceToSegment(p.x, p.y, old.x, old.y, shot.x, shot.y) <= shot.radius + PLAYER_RADIUS);
      const { shot: name, color } = ENTRANCE_SHIPS[shot.element];
      if (target) {
        this.host.damage(target.pilot, ENTRANCE_SHIP_ATTACK, name, shot.element === 2 ? 'shock' : undefined);
        return false;
      }
      if (shot.life <= 0 || shot.x < -30 || shot.x > width + 30 || shot.y < -30 || shot.y > height + 30) return false;
      g.lineStyle(shot.radius, color, 0.30).lineBetween(shot.x - shot.vx * 0.076, shot.y - shot.vy * 0.076, shot.x, shot.y);
      if (shot.element === 1) {
        const angle = Math.atan2(shot.vy, shot.vx);
        const dx = Math.cos(angle), dy = Math.sin(angle);
        g.fillStyle(0xb7eaff).fillTriangle(shot.x + dx * 14, shot.y + dy * 14,
          shot.x - dx * 13 - dy * 6, shot.y - dy * 13 + dx * 6, shot.x - dx * 13 + dy * 6, shot.y - dy * 13 - dx * 6);
      } else {
        g.fillStyle(color, 0.9).fillCircle(shot.x, shot.y, shot.radius);
        g.fillStyle(0xfff5d9, 0.94).fillCircle(shot.x, shot.y, shot.radius * 0.42);
      }
      return true;
    });
    if (this.active) this.shots = remaining;
  }
}
