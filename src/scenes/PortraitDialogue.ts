import Phaser from 'phaser';

const TEXTURE = 'boss-dialogue-portraits';
const FRAME_SIZE = 192;
const SPEAKERS: Readonly<Record<string, number>> = {
  '???': 0, '적의 대장': 1, 티가: 2, 프리잔느: 3, 썬디스: 4, 주인공: 5,
};

export class PortraitDialogue {
  private readonly panel: Phaser.GameObjects.Graphics;
  private readonly frame: Phaser.GameObjects.Graphics;
  private readonly clip: Phaser.GameObjects.Graphics;
  private readonly mask: Phaser.Display.Masks.GeometryMask;
  private readonly portraits: Phaser.GameObjects.Image[];
  private readonly speaker: Phaser.GameObjects.Text;
  private readonly dialogue: Phaser.GameObjects.Text;
  private readonly next: Phaser.GameObjects.Text;
  private readonly choices: [Phaser.GameObjects.Text, Phaser.GameObjects.Text];
  private readonly bounds = new Phaser.Geom.Rectangle();
  private readonly portraitBounds = new Phaser.Geom.Polygon();

  static preload(scene: Phaser.Scene) {
    scene.load.spritesheet(TEXTURE, 'assets/boss/dialogue-portraits.webp', {
      frameWidth: FRAME_SIZE, frameHeight: FRAME_SIZE,
    });
  }

  constructor(private readonly scene: Phaser.Scene) {
    const { add } = scene;
    this.panel = add.graphics().setDepth(71);
    this.frame = add.graphics().setDepth(73);
    this.clip = add.graphics().setVisible(false);
    this.mask = this.clip.createGeometryMask();
    this.portraits = Array.from({ length: 3 }, () => add.image(0, 0, TEXTURE, 0)
      .setOrigin(0.5, 1).setDepth(72).setMask(this.mask));
    const fontFamily = 'system-ui, sans-serif';
    this.speaker = add.text(0, 0, '', { fontFamily, color: '#83dfff', fontStyle: 'bold' }).setDepth(74);
    this.dialogue = add.text(0, 0, '', { fontFamily, color: '#f3faff', lineSpacing: 4 }).setDepth(74);
    this.next = add.text(0, 0, '', { fontFamily, color: '#a1d7ef' }).setDepth(74);
    const addChoice = () => add.text(0, 0, '', {
      fontFamily, color: '#fef08a', backgroundColor: '#153249', padding: { x: 6, y: 3 },
    }).setDepth(74);
    this.choices = [addChoice(), addChoice()];
    this.hide();
  }

  show(name: string, words: string, index: number, total: number, choices?: readonly [string, string]) {
    const { width, height } = this.scene.scale;
    const compact = width < 500 || height < 380;
    const margin = compact ? 12 : 26;
    const panelWidth = Math.min(890, width - margin * 2);
    const left = (width - panelWidth) / 2;
    const bottom = height - margin;
    const size = Math.min(compact ? 118 : 174, panelWidth * (compact ? 0.28 : 0.24), height * 0.34);
    const slant = Math.round(size * 0.23);
    const portraitWidth = size - slant;
    const dialogueLeft = left + size - slant;
    const textLeft = left + size + (compact ? 9 : 19);
    const right = left + panelWidth;
    const inset = compact ? 9 : 14;
    const textWidth = right - textLeft - inset;

    const speakers = name.split('&');
    this.speaker.setFontSize(compact ? 12 : 15).setWordWrapWidth(textWidth, true)
      .setText(speakers.join(' · ')).setVisible(true);
    this.dialogue.setFontSize(compact ? 14 : 19).setWordWrapWidth(textWidth, true).setText(words).setVisible(true);
    this.choices.forEach((choice, i) => {
      choice.setVisible(choices !== undefined);
      if (choices) choice.setFontSize(compact ? 13 : 16).setWordWrapWidth(textWidth - 12, true)
        .setFixedSize(textWidth, 0).setText(`${i + 1}. ${choices[i]}`);
    });
    this.next.setFontSize(compact ? 10 : 12).setWordWrapWidth(textWidth, true)
      .setText(choices ? '선택 · 1 / 2 / Xbox A·B / 터치' : `${index + 1}/${total}    다음 ▶  F / Xbox A / 터치`)
      .setVisible(true);

    const choicesHeight = choices ? this.choices[0].height + this.choices[1].height + 12 : 0;
    const boxHeight = Math.max(compact ? 72 : 96,
      this.speaker.height + this.dialogue.height + choicesHeight + this.next.height + inset * 2 + 9);
    const top = bottom - boxHeight;
    const portraitTop = bottom - Math.max(size, boxHeight);
    this.speaker.setPosition(textLeft, top + inset);
    this.dialogue.setPosition(textLeft, this.speaker.y + this.speaker.height + 3);
    if (choices) {
      this.choices[0].setPosition(textLeft, this.dialogue.y + this.dialogue.height + 6);
      this.choices[1].setPosition(textLeft, this.choices[0].y + this.choices[0].height + 6);
    }
    this.next.setPosition(textLeft, bottom - inset - this.next.height);

    const shape = [
      { x: left, y: portraitTop }, { x: left + portraitWidth, y: portraitTop },
      { x: left + size, y: bottom }, { x: left + slant, y: bottom },
    ];
    this.panel.clear().setVisible(true)
      .fillStyle(0x061624, 0.97).fillRect(dialogueLeft, top, right - dialogueLeft, boxHeight)
      .lineStyle(2, 0x2e9bd0, 1).strokeRect(dialogueLeft, top, right - dialogueLeft, boxHeight)
      .fillStyle(0x13263d, 1).fillPoints(shape, true);
    this.clip.clear().fillStyle(0xffffff).fillPoints(shape, true);
    this.frame.clear().setVisible(true).lineStyle(3, 0x55d9ff).strokePoints(shape, true);

    this.portraits.forEach((portrait, i) => {
      if (i >= speakers.length) { portrait.setVisible(false); return; }
      const center = left + size / 2;
      if (speakers.length === 1) {
        portrait.setFrame(SPEAKERS[name] ?? 0).setCrop()
          .setPosition(center, bottom).setDisplaySize(size, bottom - portraitTop).setVisible(true);
        return;
      }
      const tileWidth = Math.floor(FRAME_SIZE / speakers.length);
      const tileSize = Math.min(size * 0.84, portraitWidth * 0.97);
      const centerOffset = (i - (speakers.length - 1) / 2) * tileSize / speakers.length;
      portrait.setFrame(SPEAKERS[speakers[i]] ?? 0)
        .setCrop(Math.floor((FRAME_SIZE - tileWidth) / 2), 0, tileWidth, FRAME_SIZE)
        .setPosition(center + centerOffset + slant * 0.32, bottom)
        .setDisplaySize(tileSize, tileSize).setVisible(true);
    });
    this.bounds.setTo(dialogueLeft, top, right - dialogueLeft, boxHeight);
    this.portraitBounds.setTo(shape);
  }

  contains(x: number, y: number) {
    return this.panel.visible && (this.bounds.contains(x, y) || this.portraitBounds.contains(x, y));
  }

  choiceAt(x: number, y: number) {
    return this.choices.findIndex(choice => choice.visible && choice.getBounds().contains(x, y));
  }

  hide() {
    for (const item of [this.panel, this.frame, ...this.portraits, this.speaker, this.dialogue, this.next, ...this.choices]) item.setVisible(false);
  }

  destroy() {
    for (const item of [this.panel, this.frame, ...this.portraits, this.speaker, this.dialogue, this.next, ...this.choices, this.clip]) item.destroy();
    this.mask.destroy();
  }
}
