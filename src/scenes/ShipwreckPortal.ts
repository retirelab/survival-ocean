import Phaser from 'phaser';

export class ShipwreckPortal {
  private readonly water: Phaser.GameObjects.Graphics;
  private readonly button: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.water = scene.add.graphics().setDepth(3).setVisible(false);
    this.button = scene.add.text(0, 0, '', {
      color: '#ecfeff',
      backgroundColor: '#164e63',
      fontSize: '16px',
      fontStyle: 'bold',
      padding: { x: 12, y: 8 },
    }).setOrigin(0.5).setDepth(37).setVisible(false);
  }

  get ready() { return this.button.visible; }

  hitButton(x: number, y: number) {
    return this.ready && this.button.getBounds().contains(x, y);
  }

  hide() {
    this.water.setVisible(false);
    this.button.setVisible(false);
  }

  draw(x: number, y: number, radius: number, time: number, inside: boolean,
    player: { x: number; y: number }, canEnter: boolean) {
    const water = this.water;
    const squash = 0.64;
    water.clear().setVisible(true);
    water.fillStyle(0x0e7490, 0.20).fillEllipse(x, y, radius * 2, radius * 2 * squash);
    water.fillStyle(0x082f49, 0.58).fillEllipse(x, y, radius * 1.25, radius * 1.25 * squash);
    for (let arm = 0; arm < 4; arm++) {
      water.lineStyle(Math.max(2, radius * 0.029), arm % 2 ? 0x67e8f9 : 0x22d3ee, 0.72);
      water.beginPath();
      for (let step = 0; step <= 28; step++) {
        const progress = step / 28;
        const angle = time * 2.1 + arm * Math.PI / 2 + progress * Math.PI * 2.65;
        const distance = radius * (0.06 + progress * 0.94);
        const px = x + Math.cos(angle) * distance;
        const py = y + Math.sin(angle) * distance * squash;
        if (step === 0) water.moveTo(px, py);
        else water.lineTo(px, py);
      }
      water.strokePath();
    }
    water.fillStyle(0xcffafe, 0.85).fillCircle(x, y, Math.max(2, radius * 0.047));

    const nearby = Math.hypot(player.x - x, (player.y - y) / squash) <= radius + 20;
    this.button.setVisible(canEnter && nearby);
    if (this.ready) {
      this.button.setText(inside ? '둥지로 돌아가기 (A / V)' : '입장하기 (A / V)')
        .setPosition(Math.max(this.button.width / 2 + 6, x), y - radius * squash - 22);
    }
  }
}
