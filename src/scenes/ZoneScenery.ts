import Phaser from 'phaser';

const BACKGROUND_DIRECTORY = 'assets/backgrounds';
const TERRAIN_TEXTURES = ['sediment', 'ice'] as const;

export class ZoneScenery {
  private readonly backdrop: Phaser.GameObjects.Image;
  private readonly terrain: Phaser.GameObjects.Image;
  private readonly terrainMask: Phaser.Display.Masks.GeometryMask;
  readonly terrainShape: Phaser.GameObjects.Graphics;

  static preload(scene: Phaser.Scene, backgrounds: readonly string[]) {
    for (const name of new Set([...backgrounds, ...TERRAIN_TEXTURES])) {
      scene.load.image(ZoneScenery.textureKey(name), `${BACKGROUND_DIRECTORY}/${name}.webp`);
    }
  }

  private static textureKey(name: string) {
    return `zone-scenery-${name}`;
  }

  constructor(scene: Phaser.Scene) {
    this.backdrop = scene.add.image(0, 0, '__DEFAULT').setDepth(-20).setVisible(false);
    this.terrainShape = scene.make.graphics({}, false);
    this.terrainMask = this.terrainShape.createGeometryMask();
    this.terrain = scene.add.image(0, 0, '__DEFAULT').setDepth(-5).setMask(this.terrainMask).setVisible(false);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.terrain.scene) this.terrain.clearMask();
      this.terrainMask.destroy();
      this.terrainShape.destroy();
    });
  }

  backdropPoint(x: number, y: number) {
    if (!this.backdrop.visible) return undefined;
    return {
      x: this.backdrop.x + (x - 0.5) * this.backdrop.displayWidth,
      y: this.backdrop.y + (y - 0.5) * this.backdrop.displayHeight,
    };
  }

  show(background: string, width: number, height: number, terrainTexture?: typeof TERRAIN_TEXTURES[number], focusX = 0.5) {
    const backdropKey = ZoneScenery.textureKey(background);
    this.backdrop.setTexture(backdropKey).setVisible(this.backdrop.texture.key === backdropKey);
    this.backdrop.setScale(Math.max(width / this.backdrop.width, height / this.backdrop.height));
    const surplus = Math.max(0, this.backdrop.displayWidth - width) / 2;
    const shift = Phaser.Math.Clamp((0.5 - focusX) * this.backdrop.displayWidth, -surplus, surplus);
    this.backdrop.setPosition(width / 2 + shift, height / 2);

    this.terrainShape.clear();
    this.terrain.setVisible(false);
    if (terrainTexture) {
      const terrainKey = ZoneScenery.textureKey(terrainTexture);
      this.terrain.setTexture(terrainKey).setVisible(this.terrain.texture.key === terrainKey);
      this.terrain.setPosition(width / 2, height / 2).setDisplaySize(width, height);
    }
  }
}
