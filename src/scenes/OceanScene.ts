import { MegalodonBoss } from './MegalodonBoss';
import { DEATH_VALLEY_ZONE, DEEP_ZONE, RUINED_PASSAGE_ZONE, deathValleyUnlocked } from '../game/Megalodon';
import { GelatonBoss } from './GelatonBoss';
import { GELATON, WAREHOUSE_ZONE, warehouseUnlocked } from '../game/Gelaton';
import { MechadionBoss } from './MechadionBoss';
import { PortraitDialogue } from './PortraitDialogue';
import { mechadionUnlocked } from '../game/Mechadion';
import { BaseEntranceBoss } from './BaseEntranceBoss';
import { BASE_ENTRANCE_ZONE, baseEntranceUnlocked } from '../game/BaseEntrance';
import { MX3Boss } from './MX3Boss';
import { MX3, MX3_ZONE_INDEX } from '../game/MX3';
import Phaser from 'phaser';
import { FISH_SPRITES } from '../assets/fishSprites';
import { GameAudio } from '../audio/GameAudio';
import { DUAL_CAPACITY, PILOT_COLORS, PILOT_ROLES, DualLobby, applyPilotUpgrade, controllerKey, newRanks, newUpgradeStats,
  occupiedSubmarine, standardPads, type ControllerSlot, type UpgradeChoice, type UpgradeRanks, type UpgradeStats } from '../game/DualSurvival';
import { submarineDataUrl } from '../game/SubmarineArt';
import { GamepadControls, PAD } from '../game/GamepadControls';
import { BagAquarium } from '../game/BagAquarium';
import { storageView } from '../game/ItemStorage';
import { COOK_TIME_MS, completeCooking, eatMeal, matchesRecipeFish, takeIngredients, type CookingSave, type Recipe } from '../game/Cooking';
import { COMBAT, newFishStatus, applyWeaponStatus, tickFishStatus, fishMovementSeconds, effectiveDefense, weaponForShip, holdWeapon, shipAttack, voltChargeLevel, sawBoost, distanceToSegment, segmentHitsRect, type FishStatus, type WeaponKind } from '../game/SubmarineCombat';
import { SubmarinePanel } from '../game/SubmarinePanel';
import { SUBMARINES, getSubmarine, newFleet, craftOrEquip, damageEquippedSubmarine, inventoryResources, submarineImage, ALL_MINERALS, RARE_MINERALS, LOOT_MATERIALS, type MineralName } from '../game/Submarines';
import { PauseControls } from '../game/PauseControls';
import { HelicoprionBoss } from './HelicoprionBoss';
import { ZoneScenery } from './ZoneScenery';
import { ShipwreckPortal } from './ShipwreckPortal';
import { ABYSS_DRAGON, abyssBiteParalyzes } from '../game/AbyssDragon';
import { AbyssDragonBoss } from './AbyssDragonBoss';
import { NEST_ENTRANCE, SHIPWRECK_ZONE_INDEX } from '../game/Helicoprion';
import { GLACIAL_ZONE_INDEX, FIRST_GLACIAL_PASSAGE, SECOND_GLACIAL_PASSAGE, GLACIAL_PASSAGE_WALLS, hitsGlacialWall, glacialPassageExit } from '../game/GlacialPassages';
import { CROPS, CROP_NAMES, GRASS_HARVESTS, GRASS_LAYOUT, GRASS_REGROW_SECONDS, harvestGrass, newGrassStates, restoreGrassStates, tickGrass, type CropName, type GrassState } from '../game/Crops';
import { readSave, resolveProgress, restoreShipwreckAccess, writeSave, BASE_MAX_LEVEL, EXPANDED_MAX_LEVEL, ORE_IDS, type SaveGame } from '../game/SaveGame';

const ROCK_BREAM_SPRITE =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGkAAABACAMAAAAu/6n2AAAA/1BMVEWcnZtoZ2YkIyPh39xkYmBSUVFJTE7e7/eVlZM5NzYYGBk2MyiNnKV+kJkyN0BAQD6KfX2FhXzHpqbDw68+QEB/AABibYC+w8MAAADT5e0RGCx3h5C0xtCXqLKpu8XB091ZZ3Fse4TJ2+SJmqQtOEdMWWRkc3w5RFGCkpz+/v0EBhEkKTCis72+0NoUFhgwNTkbIzJ+fn5IU1tCTFVVVVSesLoFDCJgbnc2Nzg9PT1JSEdGRkYnKCgUFBQ3NzhWVlUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACJGlR7AAAAQHRSTlMmW50aJpbS/0hbzzD+/uPSFi0LFcEC/zMA//7+/v7+/v7+//7+/v7+/gb9+P7/+fn+Av78BP7+/tMEbrHVqLdxZhXjbgAACqFJREFUeNq1WAl727YSpA4fcZz0tX2HKBAkQFy8RFKkdVh27P//r94sIDlOYjdxmkK2PpESMdjd2dkFosV3R0n/Z10ZHbrpYv6Obq3L9eKtI/ruL24W0WQxHbvp1eCq6fkwKcvFz4zvIq0X5Xg/rZWpOs7aZTG29/uz2Sya39yWvxRpvZg97Oqac8bSgvFrZtradu1dF3lzfx1S+Z/yvuei2HClUm45LxheppPdp8fH2a+0ab24bG3DOF70x5gEksLoqrY+v1yTWevAjvX67yCtbxd71kgB51mmRMEM4/ZaSSaVNaxt6enbp1//deC+F6d3NbduEMIMxrjBjIOgDxaWMWmXV58mmOIwxfg0mYWEeDPSmsJ9+fjgzCissHrpB33ESzvn4EexXLaHw1jXXd+3bQ2sm7cjkU/OpnWrpZRFUSjZe6RRFXTl8FEbYSRz2llVKKBWbfVQLtZvtyma3LftctlLhJ8mD0Zp/1mxcDUKwwrOpGCKuNITVPkGJNAA6jPqMJtQnG/SNC28UT3DR84bVtOVYYgdqMIVOCOlqKu716FetOlfj/daMOGRDE+SVZ7Huai11r2K8zxbJQmj7xxju2EwBS9UIZEFtqvuftx70WI2ue+ERNbAqF5rFYfBAKRrFuf+itc9jFTIZDbAhUxYuI+xtr58zajoW5n7rR2AA5dxhNvR3DADVniH1U2CkeWNc7qu0yTdcNvDAbyQGyAtq+lLIn0LhkXfytzSyYJjwlVseyx8xMwITsI90lKlTZPiloC9jueJd2QN3sCTBRur6fqlqvONTXDdOQhWNE0Wx1kSIsXSBrM3qQlIDRjS8JS+60UCY2kJ9SgLqQSTy3byZVL5tDw7O7uJvrxbnlOg0wwUiLOVClxu/DghpXzDiX2e9ORJvyBjZGGlZEO1nz2LFD6V0cOyqqp30Zc1746oLVd5nJCHGk90x1PyXiY9EqjoLfSr0Bt8ytkWySAH+wHy4SqIYfkMaH5GJm+rj9GXrhOYW3OKTLPZNInYehNXngWqPyL5EZAaGOgZbwoxQCyYrdvPNoFek3ZprRi/sGm9+OOjIA+ZFITaUNgzINVLk+Q04sRTYoPIJIDmPq0bciR3+NHmw7mhktJXJ5vwHu17LZHTy6p9H3123Z93xquM5DTIe4l3mAkZFGfel0We+ZH4RcF2QLlam4YzMRohXLV/8lx0VYP/wpotxCN68mh5PnpZ6CE/SKaNh6IbH5NT7vqoHYFiuQ2MQAwN5BaQ0ggFpb33882pn3ICPLFiua3OTiwvb6OHHrWOfA93NEgn+s9Tmrw5IjU+NKuAlBOSyHwIGT0FKOYc+qeH8vYGSVXe9aIopIWsVVU9OyHdLB6XjHvBFgiSj3m6yoLH0iNSekRarU5IxoN6Skg8UBCdz32UysN0kOrDTqqd1UA6Ze56EdUO7Ui/3NasSdNArxS6ap4hJUQ+neFulq2C9whplfOeUgMP4NdVfRfNf590/UCqy1BPiA+Tch2Fsje/76TidotHBs/jFabjgKBceULyBfDIj5hIr2EfLMQStuIoTLgLjqJVAwonrAIm3f+5WIe27XJvoKkFCqw1jiFLE5ovLfILIjM/zp0ziKo7ITUDwWIAyRHSyqecZkz0VGwKFC5UEiN1heZwTd7DmzNYgHKGa3Q9rEnyQDdexA1qUnGcO+Yj1P10kYM+4SKHfBBSlidu20Hf8Y1IGlInu1NiW50HYYDr9oMFP03PXFW5hCVwvl95ZtMYnYI4mcFRKsbTRWxPSHFceO+BHG6rIZpK1zZPlbWokAU6w0faMERwXWekEKAjOp+qYkomcb5ahal5nIx6DBbmcTo6J+KLb5HgY7KJkAwWmTrHCGmHdgdZu/QlP1pEo4EGFwXnRiOASja0ajCcImXTbNQmwF5ccP2x10pdv4TEAtKS0WNuSAkJy5d1VX0MSPO2QwsASQG1pTNCgtsxaTktPdmpzDgRUM1/dY+kR5fZHJGegoacVkBa5aLjCFthdlmSKiZQ8yHuoWJFXUezZ15W8C33EcpRBr3DCp6LUaSJ6sGFHRoyDrNNFpC0Hk853S8V6lmWC9egE1AszZOUg3uGCn7t1T2qYZC0RZKTrpBkh5DkPokylsRicHqrkQVFcb1DVcXTYXqhtXhColjCe4NBVic+9eE96mSGbdUH73VgeMaF+JD41A9IWZz4JGosXE85QpVn5zMeCXLxhGROSJoEP8/UKGEM6TtPONsZgUcQqDtqbaPJft8OPEttsQEPjkirgJQzHrPeFA21qNLSG5BOkvHcJkJCHyjRHaa8KD4ovzux1N6aKtSRqCxn767aYZNfMHWRhwickDjL4MZ00xS+mWO0RCcu8hOSO6lHAyRyGzNiN3Q1tgTo2SWoB/+5bRDdCPf3+DdNIhm5zYcJKYFJchu6ypRfc+WNslKYUzoR0inRODIBQFyOXTV9jzGBbNG+Bx0q09Vy4pHQ3FEAQcnkWE4zWMLgI26PM1ErhC0HmaXTr5HIGKYFgBQ2BEq0E181Zuc1yCMs8bzao+JHB20V1DvOCkalD1QltjYF/M6Up/xFnFIBsKTOYkg+657e5b5LRx+mixwW7UgC2vvS589s2hpmhfBVY05aftiPO/RZAKFtRKhMXIGJimU5oBJqvjEF/OB6zU5AcePQsgcXoK1WSCIa9ljdqS+6q2sEy+z6qjqU1EeUZ/tOCI+xUQpagX06Om/s1ElqoRPYBhjoytjXDv3xcdCOgHSBaq7CfdquYUF8rCZhu+aTte2sREmp6jLU3Pmh7gz3PUpDG/PNCnknQdhkRaqepn67qVH90R6HPmKVs9pQYJGiCdMDtnOMEtW0bfm5C5s/1u0gILL3vrqX771dbmCKmtWGEFMGI6lzTUjNUO2od4iLXjyRBmWR5cfNgdUOvQnlAAR1Hz3rLDFx1estad9Tvxc9ntXOfijQuqIok+iS5npdOZqRZRLOOwElwqWJb6MJyaMgKOiW51/uAMrJHm0MZOJ5Xz6fokHzQ6rQXaZhzdRX0OSDDECQSLDApAGo4cZQVvNrYcQLu5ro5vHq6vEzUkm79eisqx26p4Ifx4aWnB7RuDs15bhWxvsaOEqQFIDf4Kf7dqd2+8qecDJ5uHLwRaE+g6WnvZr0oMEUJf1NtG5CoE+FHuzQsLb1/147KIi+2hLCuD8O005bROoJzO8CyU/JqROkzQi4g3ywYgeFx8/hP0SpK390n3vjwQ4HXyDVE5YP2vPhb6HSIUTYS1hJBVZAtievnma+dvIRRfAiufGZH78a6KZAICBIzzvor67qaPE2pFtP1MN0D9N2ghT5azjIdNc9TLtB2qobuxGyKLrq/nWgV23yB1SL3yeTf3et5CaQ3wx+GLy6+m4yiRZ3dQeotq3rFu/oVW9+6tTNPzUrDy1Ku0UswOF2+smPd+UsbCnKyXTsL8vZFF88/tUB1fdOEm8I7VBvmN83sDEUn+NCjus/TH7N2TK4NKsHFEqyinW/RT4Vb9bro01kxU0g3M3fOrP0hkXtLgm6piFrL9PnF5zM+1+1grNrdHq76t3Pncv/INJ8cYmuANpmZN3+o0jh6JdOJm3/TyMh4vM7PRbcvRCoX2wTHWXeDQNr9/84EhH5/VR3P2vT/wHMCgk8z33D9AAAAABJRU5ErkJggg==';

interface ZoneConfig {
  id: number;
  name: string;
  minDepth: number;
  maxDepth: number;
  reqLevel: number;
  topColor: number;
  bottomColor: number;
  background: string;
  backgroundFocusX?: number;
}

interface FishSpec {
  key: string;
  name: string;
  hp: number;
  speed: number;
  exp: number;
  scale: number;
  aggressive?: boolean;
  attack?: number;
  unique?: boolean;
  /** 가까이 가도 먼저 덤비지 않고, 피해를 입었을 때 반격합니다. */
  provokedOnly?: boolean;
  /** 원본 그림이 왼쪽을 보고 있음 */
  facesLeft?: boolean;
}

interface FishEntity {
  sprite: Phaser.GameObjects.Image | Phaser.GameObjects.Ellipse;
  label: Phaser.GameObjects.Text;
  spec: FishSpec;
  hp: number;
  vx: number;
  stunned: boolean;
  stunTimer: number;
  aggro: boolean;
  baseY: number;
  phase: number;
  status: FishStatus;
}

interface BulletEntity {
  gfx: Phaser.GameObjects.Shape;
  weapon: WeaponKind;
  damage: number;
  vx: number;
  vy: number;
  life: number;
  piercing: boolean;
  hitFish: Set<FishEntity>;
  /** 무지개빛 총알: 날아가는 동안 색이 바뀜 */
  rainbow?: boolean;
  /** 메가 볼티지 2단계: 맞은 곳 주변 물고기에게도 피해 */
  splash?: number;
}

type DragonState = 'sleeping' | 'awake' | 'dead' | 'respawning';
type DragonAttack = 'breath' | 'arm' | 'tail';
type MenuMode = 'start' | 'lobby' | 'upgrade' | null;

interface GuestPilot {
  body: Phaser.GameObjects.Container;
  ship: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  equipped: string;
  stats: UpgradeStats;
  ranks: UpgradeRanks;
  hp: number;
  invulnerable: number;
  cooldown: number;
  held: number;
  cannon: number;
  shockCooldown: number;
  rainbowTimer: number;
  armor: number;
  slow: number;
  stun: number;
  wasFiring: boolean;
  aim: { x: number; y: number };
}
type MineralType = MineralName;

interface OreNode {
  id: typeof ORE_IDS[number];
  x: number;
  y: number;
  remaining: number;
  respawnRemaining: number;
}

interface DragonDangerZone {
  type: DragonAttack;
  shape: Phaser.Geom.Rectangle | Phaser.Geom.Circle | Phaser.Geom.Polygon;
  damage: number;
  timer: number;
  targetX: number;
  targetY: number;
}

const ZONES: ZoneConfig[] = [
  { id: 0, name: '초심층', minDepth: 0, maxDepth: 100, reqLevel: 1, topColor: 0x38bdf8, bottomColor: 0x0369a1, background: 'shallows' },
  { id: 1, name: '중심층', minDepth: 100, maxDepth: 200, reqLevel: 5, topColor: 0x0284c7, bottomColor: 0x1e3a8a, background: 'midwater-coral' },
  { id: DEEP_ZONE, name: '심해', minDepth: 200, maxDepth: 300, reqLevel: 10, topColor: 0x1e1b4b, bottomColor: 0x0f172a, background: 'deep-trench-dark' },
  { id: 3, name: '지하세계', minDepth: 300, maxDepth: 400, reqLevel: 18, topColor: 0x0f172a, bottomColor: 0x042f2e, background: 'underworld-dim' },
  { id: 4, name: '빙하수 골짜기', minDepth: 400, maxDepth: 500, reqLevel: 18, topColor: 0x075985, bottomColor: 0x0c4a6e, background: 'glacial' },
  { id: 5, name: '지하세계 2층', minDepth: 500, maxDepth: 600, reqLevel: 18, topColor: 0x172554, bottomColor: 0x111827, background: 'underworld-badlands' },
  { id: 6, name: '열수분출공층', minDepth: 600, maxDepth: 700, reqLevel: 18, topColor: 0x0f172a, bottomColor: 0x030712, background: 'giant-hydrothermal-vent' },
  // 지하세계 2층 오른쪽 끝과 이어진 옆 구역. 위아래로는 이동하지 않습니다.
  { id: 7, name: '헬리코프리온의 둥지', minDepth: 500, maxDepth: 600, reqLevel: 18, topColor: 0x1c1917, bottomColor: 0x431407, background: 'helicoprion-nest' },
  { id: FIRST_GLACIAL_PASSAGE, name: '빙하수 골짜기 복도 1', minDepth: 400, maxDepth: 450, reqLevel: 18, topColor: 0x0e3656, bottomColor: 0x155878, background: 'glacial-passage-one' },
  { id: SECOND_GLACIAL_PASSAGE, name: '빙하수 골짜기 복도 2', minDepth: 450, maxDepth: 500, reqLevel: 18, topColor: 0x123b59, bottomColor: 0x092e51, background: 'glacial-passage-two' },
  { id: MX3_ZONE_INDEX, name: '지하세계 3층', minDepth: 500, maxDepth: 600, reqLevel: 18, topColor: 0x1c1e43, bottomColor: 0x111125, background: 'underworld-three' },
  { id: SHIPWRECK_ZONE_INDEX, name: '난파선 내부', minDepth: 500, maxDepth: 600, reqLevel: 18, topColor: 0x101f24, bottomColor: 0x17120e, background: 'shipwreck-interior' },
  { id: BASE_ENTRANCE_ZONE, name: '비밀기지 현관문 앞', minDepth: 20, maxDepth: 95, reqLevel: 1, topColor: 0x071922, bottomColor: 0x041015, background: 'base-entrance', backgroundFocusX: 0.35 },
  { id: WAREHOUSE_ZONE, name: '망가진 창고', minDepth: 500, maxDepth: 600, reqLevel: 18, topColor: 0x102738, bottomColor: 0x09131d, background: 'damaged-warehouse' },
  { id: RUINED_PASSAGE_ZONE, name: '심해에 파괴된 작은 통로', minDepth: 200, maxDepth: 300, reqLevel: 1, topColor: 0x062339, bottomColor: 0x041320, background: 'ruined-passage' },
  { id: DEATH_VALLEY_ZONE, name: '죽음의 골짜기', minDepth: 200, maxDepth: 300, reqLevel: 1, topColor: 0x062c38, bottomColor: 0x030d16, background: 'death-valley', backgroundFocusX: 0.53 },
];

const SHALLOW_FISH: FishSpec[] = [
  { key: 'tuna', name: '참다랑어', hp: 3, speed: 105, exp: 45, scale: 0.62 },
  { key: 'salmon', name: '연어', hp: 2, speed: 95, exp: 30, scale: 0.6 },
  { key: 'red_seabream', name: '참돔', hp: 2, speed: 85, exp: 28, scale: 0.6 },
  { key: 'rock_bream', name: '돌돔', hp: 2, speed: 80, exp: 28, scale: 0.6 },
  { key: 'trout', name: '송어', hp: 1, speed: 100, exp: 22, scale: 0.6 },
  { key: 'shrimp', name: '흰다리새우', hp: 1, speed: 75, exp: 18, scale: 0.68 },
  { key: 'flounder', name: '광어', hp: 2, speed: 70, exp: 25, scale: 0.62 },
  { key: 'eel', name: '붕장어', hp: 2, speed: 100, exp: 32, scale: 0.62 },
];

const MID_FISH: FishSpec[] = [
  { key: 'lobster', name: '랍스터', hp: 4, speed: 75, exp: 60, scale: 0.6 },
  { key: 'squid', name: '오징어', hp: 3, speed: 110, exp: 55, scale: 0.6 },
  { key: 'octopus', name: '문어', hp: 5, speed: 70, exp: 70, scale: 0.62 },
  { key: 'crab', name: '꽃게', hp: 3, speed: 65, exp: 50, scale: 0.6 },
  { key: 'mackerel', name: '전갱이', hp: 2, speed: 115, exp: 40, scale: 0.6 },
  { key: 'shark', name: '백상아리', hp: 50, speed: 120, exp: 400, scale: 0.72, aggressive: true, attack: 20, unique: true },
  { key: 'sailfish', name: '돛세치', hp: 15, speed: 145, exp: 180, scale: 0.68, aggressive: true, attack: 10, unique: true },
  { key: 'marlin', name: '청세치', hp: 15, speed: 140, exp: 180, scale: 0.68, aggressive: true, attack: 10, unique: true },
  { key: 'grouper', name: '다금바리', hp: 10, speed: 90, exp: 120, scale: 0.65, aggressive: true, attack: 3, unique: true },
];

const DEEP_FISH: FishSpec[] = [
  { key: 'shark', name: '백상아리', hp: 100, speed: 125, exp: 600, scale: 0.76, aggressive: true, attack: 20, unique: true },
  { key: 'lobster', name: '랍스터', hp: 30, speed: 85, exp: 180, scale: 0.64, aggressive: true, attack: 10 },
  { key: 'king_crab', name: '킹크랩', hp: 30, speed: 75, exp: 200, scale: 0.68, aggressive: true, attack: 12 },
  { key: 'octopus', name: '문어', hp: 10, speed: 85, exp: 110, scale: 0.62, aggressive: true, attack: 6 },
  { key: 'flounder', name: '광어', hp: 10, speed: 80, exp: 100, scale: 0.62, aggressive: true, attack: 5 },
  { key: 'tuna', name: '참다랑어', hp: 3, speed: 115, exp: 60, scale: 0.62 },
];

// 빙하수 골짜기. 그림은 2배 크기로 저장해 scale 0.5 근처로 표시합니다.
const GLACIAL_FISH: FishSpec[] = [
  { key: 'glacial_mako', name: '청상아리', hp: 120, speed: 150, exp: 700, scale: 0.5, aggressive: true, provokedOnly: true, attack: 25, unique: true },
  { key: 'glacial_marlin', name: '청세치', hp: 40, speed: 155, exp: 260, scale: 0.5, aggressive: true, provokedOnly: true, attack: 15, unique: true },
  { key: 'glacial_sailfish', name: '돛세치', hp: 40, speed: 160, exp: 260, scale: 0.5, aggressive: true, provokedOnly: true, attack: 15, unique: true },
  { key: 'glacial_herring', name: '청어', hp: 8, speed: 120, exp: 80, scale: 0.5 },
  { key: 'glacial_icefish', name: '남극빙어', hp: 10, speed: 90, exp: 90, scale: 0.5, facesLeft: true },
  { key: 'glacial_mackerel', name: '고등어', hp: 8, speed: 125, exp: 80, scale: 0.5 },
  { key: 'glacial_shrimp', name: '흰다리새우', hp: 5, speed: 75, exp: 60, scale: 0.5 },
  { key: 'glacial_squid', name: '오징어', hp: 12, speed: 110, exp: 100, scale: 0.5 },
];
const GLACIAL_FISH_FILES: Record<string, string> = {
  glacial_mako: 'mako', glacial_marlin: 'marlin_blue', glacial_sailfish: 'sailfish_blue', glacial_herring: 'herring',
  glacial_icefish: 'icefish', glacial_mackerel: 'mackerel_atl', glacial_shrimp: 'shrimp_white', glacial_squid: 'squid_red',
};

const UNDERWORLD_2F_LARGE_PREDATOR_HP = 150;
const UNDERWORLD_2F_FISH: FishSpec[] = [
  { key: 'underworld_great_white', name: '백상아리', hp: UNDERWORLD_2F_LARGE_PREDATOR_HP, speed: 150, exp: 800, scale: 0.5, aggressive: true, provokedOnly: true, attack: 30, unique: true },
  { key: 'underworld_crocodile', name: '바다악어', hp: UNDERWORLD_2F_LARGE_PREDATOR_HP, speed: 105, exp: 800, scale: 0.5, aggressive: true, provokedOnly: true, attack: 30, unique: true },
  { key: 'underworld_horse_mackerel', name: '전갱이', hp: 10, speed: 125, exp: 90, scale: 0.5 },
  { key: 'underworld_octopus', name: '문어', hp: 16, speed: 85, exp: 120, scale: 0.5 },
  { key: 'underworld_squid', name: '오징어', hp: 14, speed: 115, exp: 110, scale: 0.5 },
  { key: 'underworld_lobster', name: '랍스타', hp: 45, speed: 100, exp: 280, scale: 0.5, aggressive: true, provokedOnly: true, attack: 16, unique: true },
  { key: 'underworld_king_crab', name: '킹크랩', hp: 22, speed: 75, exp: 160, scale: 0.5 },
  { key: 'underworld_conger', name: '붕장어', hp: 15, speed: 120, exp: 115, scale: 0.5 },
  { key: 'underworld_grouper', name: '다금바리', hp: 55, speed: 115, exp: 340, scale: 0.5, aggressive: true, provokedOnly: true, attack: 20, unique: true },
];

const SHIPWRECK_FISH: FishSpec[] = [
  ...GLACIAL_FISH.filter(({ key }) => ['glacial_marlin', 'glacial_sailfish', 'glacial_mackerel'].includes(key)),
  ...UNDERWORLD_2F_FISH.filter(({ key }) => ['underworld_king_crab', 'underworld_crocodile'].includes(key)),
  { key: 'wreck_tuna', name: '참다랑어', hp: 24, speed: 115, exp: 145, scale: 0.5 },
  { key: 'wreck_crab', name: '꽃게', hp: 18, speed: 65, exp: 120, scale: 0.5 },
  { key: 'wreck_rock_bream', name: '돌돔', hp: 16, speed: 80, exp: 100, scale: 0.5, facesLeft: true },
];

const DRAGON_ZONE_INDEX = 3;
/** 위아래로 이어진 마지막 구역(열수분출공층). 그 뒤 구역은 옆으로 들어갑니다. */
const LAST_DEPTH_ZONE_INDEX = 6;
const UNDERWORLD_2F_ZONE_INDEX = 5;
const NEST_ZONE_INDEX = 7;
/** 열수분출공층: 잠든 수룡 → 진화한 수룡 보스전 */
const ABYSS_ZONE_INDEX = 6;
const DRAGON_MAX_HP = 1250;
const DRAGON_ATTACK_DAMAGE = 50;
const DRAGON_RESPAWN_SECONDS = 5 * 60;
const ORE_MINES_PER_NODE = 5;
const ORE_RESPAWN_SECONDS = 60;
const MINERAL_TABLE: Array<{ name: MineralType; limit: number; color: number; chance: number }> = [
  { name: '다이아몬드', limit: 0.15, color: 0x67e8f9, chance: 15 },
  { name: '루비', limit: 0.35, color: 0xe11d48, chance: 20 },
  { name: '사파이어', limit: 0.55, color: 0x2563eb, chance: 20 },
  { name: '토파즈', limit: 0.75, color: 0xf59e0b, chance: 20 },
  { name: '부싯돌', limit: 1, color: 0x374151, chance: 25 },
];
/** 빙하수 골짜기에 가 본 뒤에만 나오는 희귀 광물: 한 번 캘 때 각각 4% (합계 20%) */
const RARE_MINERAL_CHANCE = 0.04;
const RARE_MINERAL_COLORS: Record<string, number> = {
  그라시스메탈: 0x38bdf8, 레인보우크리스탈: 0xf0abfc, '슈퍼 루비': 0xdc2626, '슈퍼 사파이어': 0x1d4ed8, '슈퍼 토파즈': 0xeab308,
};
/** 광물 그림(public/assets/items). 부싯돌은 그림 없이 도형으로 표시합니다. */
const MINERAL_ICONS: Partial<Record<MineralType, string>> = {
  다이아몬드: 'mineral-diamond', 루비: 'mineral-ruby', 사파이어: 'mineral-sapphire', 토파즈: 'mineral-topaz',
  그라시스메탈: 'ore-glacis-metal', 레인보우크리스탈: 'ore-rainbow-crystal', '슈퍼 루비': 'ore-super-ruby',
  '슈퍼 사파이어': 'ore-super-sapphire', '슈퍼 토파즈': 'ore-super-topaz',
};
/** 구역별 광석바위 위치와 HUD 이름. 저장 파일의 바위 ID는 그대로 사용합니다. */
const ORE_LAYOUT: Record<number, Partial<Record<OreNode['id'], { side: 'left' | 'right'; y: number; label: string }>>> = {
  1: {
    upper: { side: 'right', y: 0.24, label: '오른쪽 위' },
    lower: { side: 'left', y: 0.64, label: '왼쪽 아래' },
    upper_left: { side: 'left', y: 0.24, label: '왼쪽 위' },
    lower_right: { side: 'right', y: 0.64, label: '오른쪽 아래' },
  },
  5: {
    uw2_a: { side: 'right', y: 0.18, label: '오른쪽 맨 위' },
    uw2_b: { side: 'right', y: 0.67, label: '오른쪽 중하단' },
    uw2_c: { side: 'right', y: 0.84, label: '오른쪽 맨 아래' },
    uw2_d: { side: 'right', y: 0.34, label: '오른쪽 중상단' },
  },
};
const ORE_CRYSTAL_GLINTS = [
  { x: -0.36, y: -0.11, color: 0x7aefff },
  { x: -0.05, y: -0.40, color: 0xd6a9ff },
  { x: 0.34, y: -0.23, color: 0xff8ba6 },
  { x: 0.37, y: 0.01, color: 0xffcb78 },
  { x: 0.13, y: -0.13, color: 0x79fcb1 },
] as const;

const UPGRADE_TITLES = [
  { name: '기본', medal: '🔵', border: 0x0ea5e9, text: '#7dd3fc' },
  { name: 'BRONZE', medal: '🥉', border: 0xb87333, text: '#fdba74' },
  { name: 'SILVER', medal: '🥈', border: 0xc0c0c0, text: '#e2e8f0' },
  { name: 'GOLD', medal: '🥇', border: 0xffd700, text: '#fde047' },
] as const;

export class OceanScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Container;
  private submarineSprite!: Phaser.GameObjects.Image;
  private fleet = newFleet();
  private submarinePanel?: SubmarinePanel;
  private facing = 1;
  private aimDirection = { x: 1, y: 0 };
  private speed = 250;
  private readonly bulletDamage = 1;
  private attackMultiplier = 1;
  private defenseMultiplier = 1;
  private rapidFireMultiplier = 1;
  private bulletSpeedMultiplier = 1;
  private autoFireEnabled = true;
  private regenAmount = 0;
  private regenInterval = 0;
  private regenTimer = 0;
  private readonly maxHp = 250;
  private playerHp = 250;
  private playerInvuln = 0;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyV!: Phaser.Input.Keyboard.Key;
  private keyF!: Phaser.Input.Keyboard.Key;
  private keyT!: Phaser.Input.Keyboard.Key;
  private keyM!: Phaser.Input.Keyboard.Key;
  private keyH!: Phaser.Input.Keyboard.Key;
  private keyG!: Phaser.Input.Keyboard.Key;
  private keyE!: Phaser.Input.Keyboard.Key;
  private keyB!: Phaser.Input.Keyboard.Key;
  private keyZ!: Phaser.Input.Keyboard.Key;
  private keyEnter!: Phaser.Input.Keyboard.Key;
  private keyNumbers: Phaser.Input.Keyboard.Key[] = [];

  private readonly audio = new GameAudio();

  private zoneIndex = 0;
  private level = 1;
  private maxLevel = BASE_MAX_LEVEL;
  private maxLevelExpanded = false;
  private bag: string[] = [];
  private get maxBag() { return this.dualControllers.length ? DUAL_CAPACITY : 12; }
  private lobby = new DualLobby();
  private dualControllers: ControllerSlot[] = [];
  private connectedPads: Gamepad[] = [];
  private pilotInputs = new Map<string, GamepadControls>();
  private guests: GuestPilot[] = [];
  private teleportGuests = false;
  private upgradePilot = 0;
  private roundChoices = new Set<string>();
  private shopPilot = 0;
  private hostBadge?: Phaser.GameObjects.Text;
  private readonly maxFishPerZone = 12;

  private bgGraphics!: Phaser.GameObjects.Graphics;
  private zoneScenery!: ZoneScenery;
  private ventBubbles!: Phaser.GameObjects.Graphics;
  private ventMouth?: { x: number; y: number };
  private shipwreckPortal!: ShipwreckPortal;
  private nestShipwreck!: Phaser.GameObjects.Image;
  private decoGraphics!: Phaser.GameObjects.Graphics;
  private grassImages: Phaser.GameObjects.Image[] = [];
  private grassStates: GrassState[] = newGrassStates();
  private nearbyGrass?: GrassState;
  private cropInventory = Object.fromEntries(CROP_NAMES.map(name => [name, 0])) as Record<CropName, number>;
  private cooking: CookingSave = { meals: {} };
  private bubbles: Phaser.GameObjects.Arc[] = [];
  private fishList: FishEntity[] = [];
  private bullets: BulletEntity[] = [];

  private hudText!: Phaser.GameObjects.Text;
  private bagText!: Phaser.GameObjects.Text;
  private statsText!: Phaser.GameObjects.Text;
  private mineralText!: Phaser.GameObjects.Text;
  private noticeText!: Phaser.GameObjects.Text;
  private noticeTimer = 0;
  private aiming = false;
  private touchAimEnabled = false;
  private aimBtnBg!: Phaser.GameObjects.Arc;
  private aimBtnText!: Phaser.GameObjects.Text;
  private aimLockedUntilRelease = false;
  private aimGraphics!: Phaser.GameObjects.Graphics;
  private aimText!: Phaser.GameObjects.Text;

  // 가상 조이스틱 & 터치 액션 버튼 (모바일/태블릿 멀티터치 대응)
  private joyBase!: Phaser.GameObjects.Arc;
  private joyThumb!: Phaser.GameObjects.Arc;
  private joyLabel!: Phaser.GameObjects.Text;
  private joyPointerId: number | null = null;
  private joyCenter = { x: 96, y: 0 };
  private joyVec = { x: 0, y: 0 };
  private readonly joyRadius = 54;

  private shootBtnBg!: Phaser.GameObjects.Arc;
  private shootBtnText!: Phaser.GameObjects.Text;
  private shootPointerId: number | null = null;
  private shootHolding = false;

  private collectBtnBg!: Phaser.GameObjects.Arc;
  private collectBtnText!: Phaser.GameObjects.Text;

  private tankBtnBg!: Phaser.GameObjects.Arc;
  private tankBtnText!: Phaser.GameObjects.Text;

  private harvestBtnBg!: Phaser.GameObjects.Rectangle;
  private harvestBtnText!: Phaser.GameObjects.Text;
  private mineBtnBg!: Phaser.GameObjects.Rectangle;
  private mineBtnText!: Phaser.GameObjects.Text;
  private oreNodes: OreNode[] = [];
  private oreSprites = new Map<OreNode['id'], Phaser.GameObjects.Image>();
  private oreGlints!: Phaser.GameObjects.Graphics;
  private nearbyOre?: OreNode;
  private mineralInventory = Object.fromEntries(ALL_MINERALS.map(name => [name, 0])) as Record<MineralType, number>;

  private dragonState: DragonState = 'sleeping';
  private dragonHp = DRAGON_MAX_HP;
  private dragonHarvests = 0;
  private dragonRespawnRemaining = 0;
  private dragonAttackCooldown = 3;
  private lastDragonAttack?: DragonAttack;
  private dragonSprite?: Phaser.GameObjects.Image;
  private dragonStatusText?: Phaser.GameObjects.Text;
  private dragonRespawnText?: Phaser.GameObjects.Text;
  private dragonDanger?: DragonDangerZone;
  private dragonDangerGraphics!: Phaser.GameObjects.Graphics;
  private dragonDangerText!: Phaser.GameObjects.Text;
  private dragonBossBar!: Phaser.GameObjects.Graphics;
  private dragonBossText!: Phaser.GameObjects.Text;
  private dragonLoot: string[] = [];
  private dragonPassUnlocked = false;
  private helicoprion!: HelicoprionBoss;
  private abyssDragon!: AbyssDragonBoss;
  private mx3Boss!: MX3Boss;
  private baseEntrance!: BaseEntranceBoss;
  private mechadion!: MechadionBoss;
  private gelaton!: GelatonBoss;
  private megalodon!: MegalodonBoss;
  private snowSlow = 0;
  private auraTimer = 0;

  private menuMode: MenuMode = null;
  private menuStage = 0;
  private menuInputLockedUntil = 0;
  private menuObjects: Phaser.GameObjects.GameObject[] = [];
  private menuTargets: Array<{ bounds: Phaser.Geom.Rectangle; action: () => void }> = [];
  private menuSelection = 0;
  private menuSelectionOutline?: Phaser.GameObjects.Rectangle;
  private gamepad = new GamepadControls();
  private pendingZoneTransition?: { zoneIndex: number; spawnY: number };
  private completedUpgradeStages = new Set<number>();
  private upgradeRanks: Record<'rapid' | 'defense' | 'attack', number> = {
    rapid: 0,
    defense: 0,
    attack: 0,
  };

  private pauseControls?: PauseControls;
  private bagAquarium?: BagAquarium;
  private fishArtCache = new Map<string, string>();
  private savedGame = readSave();

  private spawnTimer = 0;
  private shootCooldown = 0;
  private armorRemaining = 0;
  private playerParalysis = 0;
  private helicoprionKnockback?: { dx: number; dy: number; remaining: number };
  private shockCooldown = 0;
  private shockBtnBg!: Phaser.GameObjects.Arc;
  private shockBtnText!: Phaser.GameObjects.Text;
  private breathGraphics!: Phaser.GameObjects.Graphics;
  private armorGraphics!: Phaser.GameObjects.Graphics;
  private breathDamageTimer = 0;
  /** 특별 잠수함 무기 상태 */
  private fireHeld = 0;
  private fireWasDown = false;
  private dashCooldown = 0;
  private sawHitTimes = new Map<object, number>();
  private voltCannon?: { remaining: number; tick: number };
  private rainbowRegenTimer = COMBAT.rainbowRegenSeconds;
  private gameClock = 0;

  constructor() {
    super('OceanScene');
  }

  preload() {
    for (const color of ['red', 'blue']) {
      this.load.svg(`submarine-basic-${color}`, submarineDataUrl(`basic-${color}`), { width: 128, height: 76 });
    }
    for (const sub of SUBMARINES) this.load.svg(`submarine-${sub.id}`, submarineImage(sub), { width: 128, height: 76 });
    for (const [key, dataUrl] of Object.entries(FISH_SPRITES)) {
      if (key === 'rock_bream') continue;
      if (!this.textures.exists(key)) {
        this.load.image(key, dataUrl);
      }
    }
    if (!this.textures.exists('rock_bream')) {
      this.load.image('rock_bream', ROCK_BREAM_SPRITE);
    }
    const assetBase = 'assets/boss';
    this.load.image('water_dragon_boss', `${assetBase}/water-dragon-boss.png`);
    this.load.image('water_dragon_skull', `${assetBase}/water-dragon-skull.png`);
    this.load.image('water_dragon_scales', `${assetBase}/water-dragon-scales.png`);
    HelicoprionBoss.preload(this);
    MechadionBoss.preload(this);
    PortraitDialogue.preload(this);
    GelatonBoss.preload(this);
    MegalodonBoss.preload(this);
    AbyssDragonBoss.preload(this);
    for (const key of new Set(Object.values(MINERAL_ICONS))) this.load.image(key, `assets/items/${key}.png`);
    this.load.image('loot-helicoprion-jaw', 'assets/items/loot-helicoprion-jaw.png');
    this.load.image('suspicious-grass', 'assets/items/suspicious-grass.png');
    this.load.image('ore-boulder', 'assets/items/ore-boulder.webp');
    this.load.image('ore-boulder-depleted', 'assets/items/ore-boulder-depleted.webp');
    this.load.image('nest-shipwreck', 'assets/backgrounds/nest-shipwreck.webp');
    ZoneScenery.preload(this, ZONES.map(zone => zone.background));
    for (const { key } of SHIPWRECK_FISH) {
      if (key.startsWith('wreck_')) this.load.image(key, `assets/fish/${key}.png`);
    }
    for (const crop of CROPS) this.load.image(crop.icon, `assets/items/${crop.icon}.png`);
    for (const [key, file] of Object.entries(GLACIAL_FISH_FILES)) this.load.image(key, `assets/fish/glacial-${file}.png`);
    for (const { key } of UNDERWORLD_2F_FISH) this.load.image(key, `assets/fish/${key}.png`);
  }

  create() {
    const { width, height } = this.scale;
    this.input.addPointer(3);
    this.audio.setZone(this.zoneIndex);

    this.bgGraphics = this.add.graphics().setDepth(-30);
    this.zoneScenery = new ZoneScenery(this);
    this.nestShipwreck = this.add.image(0, 0, 'nest-shipwreck').setDepth(-10).setOrigin(0.5, 1).setAlpha(0.87).setVisible(false);
    this.decoGraphics = this.add.graphics();
    this.ventBubbles = this.add.graphics().setDepth(-2);
    this.oreGlints = this.add.graphics().setDepth(2);
    this.oreSprites = new Map(ORE_IDS.map(id => [id, this.add.image(0, 0, 'ore-boulder').setVisible(false)]));
    this.shipwreckPortal = new ShipwreckPortal(this);
    this.grassImages = [0, 1, 2].map(() => this.add.image(0, 0, 'suspicious-grass').setOrigin(0.5, 1).setVisible(false));

    for (let i = 0; i < 22; i++) {
      const bubble = this.add.circle(
        Phaser.Math.Between(16, width - 16),
        Phaser.Math.Between(40, height - 20),
        Phaser.Math.Between(1, 3),
        0xc6edff,
        0.23
      );
      this.bubbles.push(bubble);
    }

    this.player = this.add.container(width / 2, 160);
    this.submarineSprite = this.add.image(0, 0, `submarine-${this.fleet.equipped}`).setDisplaySize(62, 37);
    this.player.add(this.submarineSprite);
    this.player.setDepth(10);

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyV = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.V);
      this.keyF = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);
      this.keyT = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.T);
      this.keyM = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);
      this.keyH = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.H);
      this.keyG = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.G);
      this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
      this.keyB = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.B);
      this.keyZ = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
      this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
      this.keyNumbers = [
        this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
        this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
        this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
        this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR),
      ];
    }

    this.hudText = this.add
      .text(14, 14, '', {
        fontSize: '15px',
        color: '#f0f9ff',
        fontStyle: 'bold',
        backgroundColor: 'rgba(2, 12, 23, 0.65)',
        padding: { x: 10, y: 6 },
      })
      .setDepth(30);

    this.bagText = this.add
      .text(14, 48, '', {
        fontSize: '13px',
        color: '#fde047',
        backgroundColor: 'rgba(2, 12, 23, 0.65)',
        padding: { x: 10, y: 5 },
      })
      .setDepth(30);

    this.statsText = this.add
      .text(14, 80, '', {
        fontSize: '12px',
        color: '#e0f2fe',
        backgroundColor: 'rgba(2, 12, 23, 0.65)',
        padding: { x: 10, y: 4 },
      })
      .setDepth(30);

    this.mineralText = this.add
      .text(14, 110, '', {
        fontSize: '12px',
        color: '#fef3c7',
        backgroundColor: 'rgba(2, 12, 23, 0.72)',
        padding: { x: 10, y: 4 },
      })
      .setDepth(30)
      .setVisible(false);

    this.noticeText = this.add
      .text(width / 2, height - 175, '', {
        fontSize: '14px',
        color: '#ffffff',
        fontStyle: 'bold',
        backgroundColor: 'rgba(15, 23, 42, 0.88)',
        padding: { x: 12, y: 8 },
        align: 'center',
        wordWrap: { width: Math.max(260, width - 40) },
      })
      .setOrigin(0.5)
      .setDepth(40)
      .setVisible(false);

    this.aimGraphics = this.add.graphics().setDepth(34).setVisible(false);
    this.aimText = this.add
      .text(0, 0, '🎯 조준 중 · 조이스틱/방향키 · 발사하면 해제', {
        fontSize: '13px',
        color: '#fef08a',
        fontStyle: 'bold',
        backgroundColor: 'rgba(2, 6, 23, 0.84)',
        padding: { x: 9, y: 5 },
      })
      .setOrigin(0.5)
      .setDepth(35)
      .setVisible(false);

    this.dragonDangerGraphics = this.add.graphics().setDepth(7);
    this.dragonDangerText = this.add
      .text(0, 0, '⚠️ ! 위험', {
        fontSize: '24px',
        color: '#ffffff',
        fontStyle: 'bold',
        backgroundColor: 'rgba(220, 38, 38, 0.9)',
        padding: { x: 10, y: 5 },
      })
      .setOrigin(0.5)
      .setDepth(9)
      .setVisible(false);
    this.dragonBossBar = this.add.graphics().setDepth(31);
    this.dragonBossText = this.add
      .text(width / 2, 84, '', { fontSize: '14px', color: '#ffffff', fontStyle: 'bold' })
      .setOrigin(0.5)
      .setDepth(32)
      .setVisible(false);

    this.helicoprion = new HelicoprionBoss(this, this.audio, {
      player: () => ({ x: this.player.x, y: this.player.y }),
      damagePlayer: (amount, attacker, combo) => { this.damagePlayer(amount, attacker, false, combo); },
      interruptInput: () => this.resetHeldInput(),
      recordDefeat: () => this.saveBossProgress(),
      knockPlayer: (dx, dy) => { this.helicoprionKnockback = { dx, dy, remaining: 0.26 }; },
      showNotice: message => this.showNotice(message),
      setHarvestButton: visible => {
        this.harvestBtnBg.setVisible(visible);
        this.harvestBtnText.setVisible(visible);
      },
      addLoot: item => {
        this.dragonLoot.push(item);
        this.updateHud();
      },
    });

    this.abyssDragon = new AbyssDragonBoss(this, this.audio, {
      player: () => ({ x: this.player.x, y: this.player.y }),
      damagePlayer: (amount, attacker, ignoreInvuln) => this.damagePlayer(amount, attacker, false, ignoreInvuln),
      bitePlayer: amount => {
        if (this.playerInvuln > 0 || this.damagePlayer(amount, '수룡의 깨물기')) return;
        if (abyssBiteParalyzes()) {
          this.playerParalysis = ABYSS_DRAGON.biteParalysisSeconds;
          this.showNotice('⚡ 수룡의 깨물기! 4초간 마비되어 움직일 수 없어요.');
        }
      },
      pushPlayer: (dx, dy) => {
        const { width, height } = this.scale;
        const x = Phaser.Math.Clamp(this.player.x + dx, 24, width - 24);
        const y = Phaser.Math.Clamp(this.player.y + dy, 28, height - 20);
        if (!this.abyssDragon.blocksPlayer(x, this.player.y)) this.player.x = x;
        if (!this.abyssDragon.blocksPlayer(this.player.x, y)) this.player.y = y;
      },
      showNotice: message => this.showNotice(message),
      setHarvestButton: visible => {
        this.harvestBtnBg.setVisible(visible);
        this.harvestBtnText.setVisible(visible);
      },
      addLoot: item => {
        this.dragonLoot.push(item);
        this.updateHud();
      },
    });

    this.mx3Boss = new MX3Boss(this, this.audio, {
      player: () => ({ x: this.player.x, y: this.player.y }),
      aim: () => this.aimDirection,
      bombKnockback: origin => this.takeMX3BombHit(origin),
      damage: (amount, label) => this.damagePlayer(amount, label),
      stopInput: () => this.resetHeldInput(),
      notify: message => this.showNotice(message),
      reward: items => {
        this.dragonLoot.push(...items);
        this.audio.playCollect();
        const data = this.captureSave();
        const saved = !this.dualControllers.length && writeSave(data);
        if (saved) this.savedGame = { data, error: null };
        this.showNotice(`M-X 3 격파! ${items.join(' · ')} 획득\n초심층 왼쪽에 비밀기지로 가는 길이 열렸어요.${saved || this.dualControllers.length ? '' : '\n자동 저장 실패. 브라우저 저장 설정을 확인하세요.'}`);
        this.updateHud();
      },
    });

    this.baseEntrance = new BaseEntranceBoss(this, this.audio, {
      door: () => this.zoneScenery.backdropPoint(0.29, 0.54) ?? { x: this.scale.width * 0.35, y: this.scale.height * 0.54 },
      targets: () => this.combatTargets(),
      damage: (pilot, amount, label, hazard) => {
        if (pilot === 0) {
          if (hazard === 'snow') this.snowSlow = 2.8;
          if (hazard === 'shock' && this.playerInvuln <= 0) this.playerParalysis = Math.max(this.playerParalysis, 0.7);
          this.damagePlayer(amount, label);
        } else {
          const guest = this.guests[pilot - 1];
          if (!guest) return;
          if (hazard === 'snow') guest.slow = 2.8;
          if (hazard === 'shock' && guest.invulnerable <= 0) guest.stun = Math.max(guest.stun, 0.7);
          this.damageGuest(guest, amount);
        }
      },
      stopInput: () => this.clearBossInput(),
      phaseChanged: () => this.saveBossProgress(),
    });
    this.mechadion = new MechadionBoss(this, this.audio, {
      targets: () => this.combatTargets(),
      damage: (pilot, amount, label, fixed) => {
        if (pilot === 0) this.damagePlayer(amount, label, false, Boolean(fixed), fixed);
        else {
          const guest = this.guests[pilot - 1];
          if (guest) this.damageGuest(guest, amount, fixed);
        }
      },
      stopInput: () => this.clearBossInput(),
      notice: message => this.showNotice(message),
      save: () => this.saveBossProgress(),
    });

    this.gelaton = new GelatonBoss(this, this.audio, {
      targets: () => this.combatTargets(),
      damage: (pilot, label, origin) => {
        if (pilot === 0) {
          if (this.playerInvuln > 0 || this.damagePlayer(GELATON.damage, `젤라톤 피쉬 · ${label}`) || !origin) return;
          const aim = this.knockbackFrom(this.player, origin);
          this.helicoprionKnockback = { dx: aim.x * 210, dy: aim.y * 210, remaining: 0.26 };
        } else {
          const guest = this.guests[pilot - 1];
          if (!guest || guest.invulnerable > 0) return;
          this.damageGuest(guest, GELATON.damage);
          if (!origin || guest.invulnerable > 1) return;
          const aim = this.knockbackFrom(guest.body, origin);
          this.moveGuest(guest, aim.x * 210, aim.y * 210);
        }
      },
      stopInput: () => this.clearBossInput(),
      notice: message => this.showNotice(message),
      loot: item => {
        this.dragonLoot.push(item);
        this.audio.playCollect();
        this.updateHud();
      },
      save: () => this.saveBossProgress(),
      canWarp: () => this.zoneIndex !== SHIPWRECK_ZONE_INDEX,
      warp: () => {
        this.clearBossInput();
        this.player.x = this.scale.width * 0.50;
        this.changeZone(SHIPWRECK_ZONE_INDEX, this.scale.height * 0.53);
        this.saveBossProgress();
      },
    });

    this.megalodon = new MegalodonBoss(this, this.audio, {
      targets: () => this.combatTargets(),
      mound: () => this.zoneScenery.backdropPoint(0.53, 0.60) ?? { x: this.scale.width * 0.53, y: this.scale.height * 0.60 },
      damage: (pilot, amount, label, bite) => {
        if (pilot === 0) {
          if (!bite && this.playerInvuln > 0) return false;
          return !this.damagePlayer(amount, `메갈로돈 · ${label}`, false, Boolean(bite));
        }
        const guest = this.guests[pilot - 1];
        if (guest) this.damageGuest(guest, amount);
        return false;
      },
      moveCaptured: point => this.player.setPosition(
        Phaser.Math.Clamp(point.x, 24, this.scale.width - 24),
        Phaser.Math.Clamp(point.y, 24, this.scale.height - 24)),
      stopInput: () => this.resetHeldInput(),
      notice: message => this.showNotice(message),
      harvestButton: visible => {
        this.harvestBtnBg.setVisible(visible);
        this.harvestBtnText.setVisible(visible);
      },
      loot: item => {
        this.dragonLoot.push(item);
        this.updateHud();
      },
      save: () => this.saveBossProgress(),
    });

    this.pauseControls = new PauseControls({
      pause: () => {
        this.resetHeldInput();
        this.audio.setPaused(true);
        this.scene.pause();
      },
      resume: () => {
        this.resetHeldInput();
        this.audio.setPaused(false);
        this.scene.resume();
      },
      save: () => {
        if (this.dualControllers.length) return false;
        const data = this.captureSave();
        const saved = writeSave(data);
        if (saved) this.savedGame = { data, error: null };
        return saved;
      },
    });
    this.submarinePanel = new SubmarinePanel(this.fleet, inventoryResources(this.mineralInventory, this.dragonLoot), {
      open: () => this.pauseControls?.openOverlay() ?? false,
      close: () => {
        this.shopPilot = 0;
        this.updateShop();
        this.pauseControls?.closeOverlay();
      },
      select: id => this.selectSubmarine(id),
      pilots: () => this.dualControllers.length ? this.occupiedShips() : [],
      occupied: id => occupiedSubmarine(this.occupiedShips(), id, this.shopPilot),
      selectPilot: index => { this.shopPilot = index; this.updateShop(); },
    });
    this.submarinePanel.setGlacialVisited(this.maxLevelExpanded);
    this.bagAquarium = new BagAquarium({
      open: () => this.pauseControls?.openOverlay() ?? false,
      close: () => this.pauseControls?.closeOverlay(),
      empty: () => this.emptyBagToTank(),
      bag: () => this.bag,
      capacity: () => this.maxBag,
      art: name => this.bagFishArt(name),
      storage: () => storageView(this.mineralInventory, this.cropInventory, this.dragonLoot),
      kitchen: {
        ingredients: recipe => [
          { name: recipe.fish, available: this.bag.filter(name => matchesRecipeFish(recipe, name)).length, source: '가방' },
          ...recipe.crops.map(name => ({ name, available: this.cropInventory[name], source: '보관소' })),
        ],
        state: () => this.cooking,
        start: recipe => this.startCooking(recipe),
        eat: id => this.consumeMeal(id),
        health: () => ({ hp: this.playerHp, maxHp: this.maxHp }),
      },
    });
    this.breathGraphics = this.add.graphics().setDepth(8);
    this.armorGraphics = this.add.graphics().setDepth(11);
    this.createControls();
    this.setupMultiTouchInput();
    this.layoutUI(width, height);

    const unlockAudio = () => this.audio.unlock();
    this.input.keyboard?.on('keydown', unlockAudio);
    // PRE_STEP still runs when the scene is paused by a menu.
    this.game.events.on(Phaser.Core.Events.PRE_STEP, this.pollGamepad, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.off('keydown', unlockAudio);
      this.game.events.off(Phaser.Core.Events.PRE_STEP, this.pollGamepad, this);
      this.mx3Boss.leave();
      this.baseEntrance.leave();
      this.mechadion.leave();
      this.gelaton.leave();
      this.megalodon.leave();
      this.bagAquarium?.destroy();
      this.submarinePanel?.destroy();
      this.pauseControls?.destroy();
      this.scale.off('resize', onResize);
      this.audio.destroy();
    });

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutUI(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    if (this.zoneIndex === DRAGON_ZONE_INDEX) this.ensureDragonVisual();
    else this.spawnFishWave(6);
    this.updateHud();
    this.showStartMenu();
  }

  private selectSubmarine(id: string): string | null {
    const previous = { fleet: this.fleet, minerals: this.mineralInventory, loot: this.dragonLoot };
    if (getSubmarine(id).glacial && !this.maxLevelExpanded) return '빙하수 골짜기에 처음 들어가면 제작할 수 있어요.';
    const occupant = occupiedSubmarine(this.occupiedShips(), id, this.shopPilot);
    if (occupant >= 0) return `${occupant + 1}P가 이미 탑승 중이에요.`;
    const guest = this.guests[this.shopPilot - 1];
    const result = craftOrEquip(this.fleet, inventoryResources(this.mineralInventory, this.dragonLoot), id);

    if (result.error) return result.error;
    this.fleet = guest ? { ...result.state, equipped: previous.fleet.equipped } : result.state;
    if (guest) {
      guest.equipped = id;
      guest.cooldown = 0;
      guest.held = 0;
      guest.wasFiring = false;
      guest.ship.setTexture(this.pilotTexture(id, this.shopPilot)).setDisplaySize(62, 37);
    }
    this.mineralInventory = { ...previous.minerals };
    for (const name of Object.keys(this.mineralInventory) as MineralType[]) this.mineralInventory[name] = result.resources[name];
    // 제작에 쓴 보스 전리품만 빼고 나머지 전리품은 그대로 둡니다.
    const keep = new Map<string, number>(LOOT_MATERIALS.map(name => [name, result.resources[name]]));
    this.dragonLoot = previous.loot.filter(name => {
      const left = keep.get(name);
      if (left === undefined) return true;
      keep.set(name, left - 1);
      return left > 0;
    });
    const data = this.dualControllers.length ? undefined : this.captureSave();
    if (data && !writeSave(data)) {
      this.fleet = previous.fleet;
      this.mineralInventory = previous.minerals;
      this.dragonLoot = previous.loot;
      return '저장하지 못해 제작·교체를 취소했어요. 재료는 사용되지 않았어요.';
    }
    if (data) this.savedGame = { data, error: null };
    this.applySubmarine();
    this.updateHud();
    return null;
  }

  private occupiedShips() {
    return [this.fleet.equipped, ...this.guests.map(pilot => pilot.equipped)];
  }

  private updateShop() {
    const guest = this.guests[this.shopPilot - 1];
    const fleet = guest ? { ...this.fleet, equipped: guest.equipped } : this.fleet;
    this.submarinePanel?.update(fleet, inventoryResources(this.mineralInventory, this.dragonLoot), this.fleet.equipped);
  }

  private pilotTexture(id: string, pilot: number) {
    if (id === 'basic' && this.dualControllers.length) return ['submarine-basic-red', 'submarine-basic', 'submarine-basic-blue'][pilot];
    return `submarine-${id}`;
  }

  private applySubmarine() {
    const sub = getSubmarine(this.fleet.equipped);
    this.submarineSprite?.setTexture(this.pilotTexture(sub.id, 0)).setDisplaySize(62, 37);
    this.speed = 250 * sub.speed;
    this.updateShop();
    this.breathGraphics?.clear();
    const buttonText: Record<string, string> = {
      baby_dragon: '🐉\n브레스', master_dragon: '🐲\n브레스', mega_volcano: '🔥\n화염', mega_voltage: '⚡\n차지', sword_crusher: '💨\n대시',
    };
    this.shootBtnText?.setText(buttonText[sub.id] ?? '🔫\n발사');
    this.fireHeld = 0;
    this.voltCannon = undefined;
    this.rainbowRegenTimer = COMBAT.rainbowRegenSeconds;
    this.updateShockButton();
  }

  /** 잠수함 재료에 맞는 작은 효과(다이아몬드 반짝임, 불티, 눈송이, 전기 불꽃 등)를 주변에 띄웁니다. */
  private updateSubmarineAura(dt: number) {
    this.auraTimer -= dt;
    if (this.auraTimer > 0) return;
    const id = this.fleet.equipped;
    const back = -this.facing;
    const px = this.player.x;
    const py = this.player.y;
    const rand = Phaser.Math.FloatBetween;
    const fade = (obj: Phaser.GameObjects.Shape | Phaser.GameObjects.Text, dx: number, dy: number, ms: number, scale = 1) => {
      obj.setDepth(9);
      this.tweens.add({ targets: obj, x: obj.x + dx, y: obj.y + dy, alpha: 0, scale, duration: ms, ease: 'Sine.easeOut', onComplete: () => obj.destroy() });
    };
    switch (id) {
      case 'metal': {
        this.auraTimer = 0.09;
        const color = Phaser.Utils.Array.GetRandom([0xffffff, 0xa5f3fc, 0xf5d0fe, 0xfde68a, 0xbae6fd]);
        const star = this.add.star(px + rand(-30, 30), py + rand(-18, 18), 4, 1, rand(3.5, 6), color).setAngle(rand(0, 45));
        star.setScale(0.2);
        this.tweens.add({ targets: star, scale: 1, angle: star.angle + 45, duration: 220, yoyo: true, onComplete: () => star.destroy() });
        star.setDepth(11);
        break;
      }
      case 'fire': {
        this.auraTimer = 0.05;
        const ember = this.add.circle(px + back * rand(28, 34), py + rand(-3, 3), rand(2.5, 4.5), Phaser.Utils.Array.GetRandom([0xfde047, 0xf97316, 0xef4444]));
        fade(ember, back * rand(14, 30), rand(-14, -4), rand(320, 520), 0.3);
        break;
      }
      case 'ice': {
        this.auraTimer = 0.16;
        const flake = this.add.text(px + rand(-28, 28), py + rand(-16, 16), '*', { fontSize: `${Math.round(rand(10, 15))}px`, color: '#f0f9ff', fontStyle: 'bold' }).setOrigin(0.5);
        fade(flake, back * rand(8, 18), rand(8, 18), rand(700, 1000), 0.6);
        break;
      }
      case 'electric': {
        this.auraTimer = 0.14;
        const angle = rand(0, Math.PI * 2);
        const spark = this.add.line(0, 0, 0, 0, rand(6, 11), 0, 0xfef08a).setLineWidth(2).setOrigin(0, 0.5)
          .setPosition(px + Math.cos(angle) * 22, py + Math.sin(angle) * 14).setRotation(angle);
        fade(spark, Math.cos(angle) * 8, Math.sin(angle) * 8, 160);
        break;
      }
      case 'baby_dragon': {
        this.auraTimer = 0.2;
        const bubble = this.add.circle(px + this.facing * rand(22, 30), py + rand(-14, -4), rand(2, 3.5), 0xcffafe, 0.85).setStrokeStyle(1, 0x67e8f9);
        fade(bubble, rand(-4, 4), -rand(18, 30), rand(700, 1000), 0.6);
        break;
      }
      case 'hi_metal': {
        this.auraTimer = 0.12;
        const star = this.add.star(px + rand(-28, 28), py + rand(-16, 16), 4, 1, rand(3, 5), Phaser.Utils.Array.GetRandom([0x4ade80, 0xbae6fd, 0xffffff])).setScale(0.2).setDepth(11);
        this.tweens.add({ targets: star, scale: 1, angle: 45, duration: 200, yoyo: true, onComplete: () => star.destroy() });
        break;
      }
      case 'rainbow': {
        this.auraTimer = 0.07;
        const color = Phaser.Display.Color.HSVToRGB(Math.random(), 0.7, 1).color as number;
        const star = this.add.star(px + back * rand(20, 34) + rand(-6, 6), py + rand(-14, 14), 4, 1, rand(3, 5.5), color).setScale(0.3);
        fade(star as unknown as Phaser.GameObjects.Shape, back * rand(10, 22), rand(-8, 8), 500, 1.1);
        break;
      }
      case 'mega_volcano': {
        this.auraTimer = 0.04;
        const ember = this.add.circle(px + back * rand(26, 34), py + rand(-5, 5), rand(3, 5.5), Phaser.Utils.Array.GetRandom([0xfde047, 0xf97316, 0xdc2626, 0x57534e]));
        fade(ember, back * rand(16, 34), rand(-20, -6), rand(360, 600), 0.3);
        break;
      }
      case 'mega_blizzard': {
        this.auraTimer = 0.07;
        const flake = this.add.text(px + rand(-34, 34), py + rand(-22, 22), Phaser.Utils.Array.GetRandom(['*', '❄']), { fontSize: `${Math.round(rand(10, 16))}px`, color: '#f0f9ff' }).setOrigin(0.5);
        fade(flake, back * rand(14, 30), rand(-6, 14), rand(600, 900), 0.6);
        break;
      }
      case 'mega_voltage': {
        this.auraTimer = 0.1;
        const angle = rand(0, Math.PI * 2);
        const spark = this.add.line(0, 0, 0, 0, rand(7, 12), 0, Phaser.Utils.Array.GetRandom([0xfef08a, 0x7dd3fc])).setLineWidth(2).setOrigin(0, 0.5)
          .setPosition(px + Math.cos(angle) * 26, py + Math.sin(angle) * 18).setRotation(angle);
        fade(spark, Math.cos(angle) * 10, Math.sin(angle) * 10, 160);
        break;
      }
      case 'sword_crusher': {
        this.auraTimer = 0.08;
        const spark = this.add.circle(px + this.facing * 34 + rand(-6, 6), py + rand(-10, 10), rand(1.5, 3), Phaser.Utils.Array.GetRandom([0x5eead4, 0xfef9c3, 0xffffff]));
        fade(spark, this.facing * rand(4, 14), rand(-12, 12), 260);
        break;
      }
      case 'master_dragon': {
        this.auraTimer = 0.08;
        const ember = this.add.circle(px + rand(-26, 26), py + rand(-14, 6), rand(2, 3.5), Phaser.Utils.Array.GetRandom([0xfb923c, 0x5eead4, 0xfde68a]));
        fade(ember, rand(-6, 6), -rand(16, 28), rand(600, 900), 0.4);
        break;
      }
      case 'sturdy': {
        this.auraTimer = 0.22;
        const grit = this.add.rectangle(px + back * rand(26, 32), py + rand(4, 12), 3, 3, 0x71717a).setAngle(rand(0, 90));
        fade(grit, back * rand(4, 10), rand(10, 18), 600);
        break;
      }
      default: {
        this.auraTimer = 0.3;
        const bubble = this.add.circle(px + back * rand(28, 32), py + rand(-2, 4), rand(1.5, 2.8), 0xbae6fd, 0.8);
        fade(bubble, back * rand(6, 12), -rand(14, 22), 800);
      }
    }
  }

  private resetHeldInput() {
    this.gamepad.blockFire();
    this.gamepad.cancelMenuPress();
    for (const pad of this.pilotInputs.values()) { pad.blockFire(); pad.consumePresses(); }
    for (const guest of this.guests) { guest.held = 0; guest.wasFiring = false; }
    this.joyPointerId = null;
    this.joyVec = { x: 0, y: 0 };
    this.shootPointerId = null;
    this.shootHolding = false;
    this.joyThumb?.setPosition(this.joyCenter.x, this.joyCenter.y);
    this.shootBtnBg?.setScale(1);
    this.input.keyboard?.resetKeys();
    this.touchAimEnabled = false;
    this.aimLockedUntilRelease = false;
    this.setAiming(false);
    this.breathGraphics?.clear();
    this.fireHeld = 0;
    this.fireWasDown = false;
    this.voltCannon = undefined;
  }

  private combatTargets() {
    return [
      { pilot: 0, x: this.player.x, y: this.player.y },
      ...this.guests.flatMap((guest, i) => this.inputForPilot(i + 1)
        ? [{ pilot: i + 1, x: guest.body.x, y: guest.body.y }] : []),
    ];
  }

  private clearBossInput() {
    this.resetHeldInput();
    for (const bullet of this.bullets) bullet.gfx.destroy();
    this.bullets = [];
  }

  private saveBossProgress() {
    if (this.dualControllers.length) return;
    const data = this.captureSave();
    if (writeSave(data)) this.savedGame = { data, error: null };
  }

  private captureSave(): SaveGame {
    const { width, height } = this.scale;
    return {
      combat: { armorRemaining: this.armorRemaining, shockCooldown: this.shockCooldown, paralysisRemaining: this.playerParalysis },
      progress: { maxLevelExpanded: this.maxLevelExpanded, dragonPassUnlocked: this.dragonPassUnlocked },
      submarines: { ...this.fleet, owned: [...this.fleet.owned] },
      version: 1, savedAt: Date.now(), zoneIndex: this.zoneIndex, level: this.level,
      player: { x: this.player.x / width, y: this.player.y / height, facing: this.facing, hp: this.playerHp },
      bag: [...this.bag], dragonLoot: [...this.dragonLoot], minerals: { ...this.mineralInventory },
      upgrades: { ...this.upgradeRanks }, completedStages: [...this.completedUpgradeStages],
      stats: {
        attack: this.attackMultiplier, defense: this.defenseMultiplier, rapid: this.rapidFireMultiplier,
        bulletSpeed: this.bulletSpeedMultiplier, autoFire: this.autoFireEnabled,
        regenAmount: this.regenAmount, regenInterval: this.regenInterval, regenTimer: this.regenTimer,
      },
      dragon: { state: this.dragonState, hp: this.dragonHp, harvests: this.dragonHarvests,
        respawn: this.dragonRespawnRemaining, cooldown: this.dragonAttackCooldown },
      helicoprion: this.helicoprion.snapshot(),
      abyssDragon: this.abyssDragon.snapshot(),
      mx3: this.mx3Boss.snapshot(),
      baseEntrance: this.baseEntrance.snapshot(),
      mechadion: this.mechadion.snapshot(),
      gelaton: this.gelaton.snapshot(),
      megalodon: this.megalodon.snapshot(),
      ores: this.oreNodes.map(ore => ({ id: ore.id, remaining: ore.remaining, respawn: ore.respawnRemaining })),
      crops: { ...this.cropInventory },
      grasses: this.grassStates.map(grass => ({ ...grass })),
      cooking: { meals: { ...this.cooking.meals }, job: this.cooking.job && { ...this.cooking.job } },
      menu: { stage: this.menuStage, upgrading: this.menuMode === 'upgrade',
        nextZone: this.pendingZoneTransition?.zoneIndex ?? null,
        spawnY: (this.pendingZoneTransition?.spawnY ?? 56) / height },
    };
  }

  private restoreSave(save: SaveGame) {
    this.resetHeldInput();
    this.destroyMenu();
    this.menuMode = null;
    this.fleet = save.submarines ? { ...save.submarines, owned: [...save.submarines.owned] } : newFleet();
    this.applySubmarine();
    this.armorRemaining = save.combat?.armorRemaining ?? 0;
    this.playerParalysis = save.combat?.paralysisRemaining ?? 0;
    this.shockCooldown = save.combat?.shockCooldown ?? 0;
    // 진행 플래그는 changeZone보다 먼저 복원해야 레벨 확장 알림이 다시 뜨지 않습니다.
    const progress = resolveProgress(save);
    this.maxLevelExpanded = progress.maxLevelExpanded;
    this.maxLevel = progress.maxLevelExpanded ? EXPANDED_MAX_LEVEL : BASE_MAX_LEVEL;
    this.dragonPassUnlocked = progress.dragonPassUnlocked;
    this.submarinePanel?.setGlacialVisited(this.maxLevelExpanded);
    this.level = save.level;
    this.playerHp = save.player.hp;
    this.bag = [...save.bag];
    this.dragonLoot = [...save.dragonLoot];
    for (const name of ALL_MINERALS) this.mineralInventory[name] = save.minerals[name] ?? 0;
    for (const name of CROP_NAMES) this.cropInventory[name] = save.crops?.[name] ?? 0;
    this.grassStates = restoreGrassStates(save.grasses);
    this.cooking = { meals: { ...save.cooking?.meals }, job: save.cooking?.job && { ...save.cooking.job } };
    this.upgradeRanks = { ...save.upgrades };
    this.completedUpgradeStages = new Set(save.completedStages);
    const stats = save.stats;
    this.attackMultiplier = stats.attack;
    this.defenseMultiplier = stats.defense;
    this.rapidFireMultiplier = stats.rapid;
    this.bulletSpeedMultiplier = stats.bulletSpeed;
    this.autoFireEnabled = stats.autoFire;
    this.regenAmount = stats.regenAmount;
    this.regenInterval = stats.regenInterval;
    this.regenTimer = stats.regenTimer;
    this.dragonState = save.dragon.state as DragonState;
    this.dragonHp = save.dragon.hp;
    this.dragonHarvests = save.dragon.harvests;
    this.dragonRespawnRemaining = save.dragon.respawn;
    // Telegraphs and bullets are transient. Give the player time to react after loading.
    this.clearDragonDanger();
    this.dragonAttackCooldown = Math.max(3, save.dragon.cooldown);
    if (this.dragonState === 'dead' && this.dragonHarvests >= 3) {
      this.dragonState = 'respawning';
      this.dragonRespawnRemaining = DRAGON_RESPAWN_SECONDS;
    }
    this.oreNodes = save.ores.map(ore => ({ id: ore.id as OreNode['id'], x: 0, y: 0,
      remaining: ore.remaining, respawnRemaining: ore.respawn }));
    // 둥지에서 이어하면 보스전이 다시 시작되며 첫 공격 전 대기시간을 줍니다.
    this.helicoprion.leave();
    this.helicoprion.load(save.helicoprion, restoreShipwreckAccess(save));
    this.abyssDragon.leave();
    this.abyssDragon.load(save.abyssDragon);
    this.mx3Boss.leave();
    this.mx3Boss.load(save.mx3);
    this.baseEntrance.leave();
    this.baseEntrance.load(save.baseEntrance);
    this.mechadion.leave();
    this.mechadion.load(save.mechadion);
    this.gelaton.leave();
    this.gelaton.load(save.gelaton);
    this.megalodon.leave();
    this.megalodon.load(save.megalodon);
    const { width, height } = this.scale;
    this.changeZone(save.zoneIndex, Phaser.Math.Clamp(save.player.y * height, 28, height - 28), false);
    this.player.x = Phaser.Math.Clamp(save.player.x * width, 24, width - 24);
    this.keepPlayerInGlacialPassage();
    this.facing = save.player.facing;
    this.player.scaleX = this.facing;
    this.aimDirection = { x: this.facing, y: 0 };
    this.playerInvuln = 2;
    this.pauseControls?.setActive(true);
    this.submarinePanel?.setActive(true);
    if (save.menu.upgrading) {
      this.showUpgradeMenu(save.menu.stage, save.menu.nextZone === null ? undefined : {
        zoneIndex: save.menu.nextZone, spawnY: save.menu.spawnY * height,
      });
    }
    this.showNotice('저장한 모험을 이어합니다! 물고기는 다시 배치되고 2초간 보호됩니다.');
    this.updateHud();
  }

  private createControls() {
    // 왼쪽 가상 조이스틱
    this.joyBase = this.add
      .circle(0, 0, this.joyRadius, 0x0f172a, 0.45)
      .setStrokeStyle(3, 0x38bdf8, 0.75)
      .setDepth(35);

    this.joyThumb = this.add
      .circle(0, 0, 24, 0x38bdf8, 0.85)
      .setStrokeStyle(2, 0xe0f2fe, 0.95)
      .setDepth(36);

    this.joyLabel = this.add
      .text(0, 0, '조이스틱', {
        fontSize: '11px',
        color: '#bae6fd',
      })
      .setOrigin(0.5)
      .setDepth(36);

    // 오른쪽 터치 발사 버튼 (누르고 있으면 연속 발사)
    this.shootBtnBg = this.add
      .circle(0, 0, 42, 0x0284c7, 0.85)
      .setStrokeStyle(3, 0x7dd3fc, 0.95)
      .setDepth(35);

    this.shootBtnText = this.add
      .text(0, 0, '🔫\n발사', {
        fontSize: '14px',
        color: '#ffffff',
        fontStyle: 'bold',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(36);

    // 한 번 터치해 조준하고, 조이스틱으로 방향을 바꾼 뒤 발사합니다.
    this.aimBtnBg = this.add.circle(0, 0, 30, 0x334155, 0.95)
      .setStrokeStyle(2, 0xfde047, 0.95)
      .setDepth(35);
    this.aimBtnText = this.add.text(0, 0, '🎯\n조준', {
      fontSize: '12px', color: '#fef08a', fontStyle: 'bold', align: 'center',
    }).setOrigin(0.5).setDepth(36);

    this.shockBtnBg = this.add.circle(0, 0, 32, 0x334155, 0.95)
      .setStrokeStyle(2, 0xfde047).setDepth(35).setVisible(false);
    this.shockBtnText = this.add.text(0, 0, '⚡ B\n전기일격', {
      fontSize: '11px', color: '#fef08a', fontStyle: 'bold', align: 'center',
    }).setOrigin(0.5).setDepth(36).setVisible(false);

    // 수집 버튼 (F)
    this.collectBtnBg = this.add
      .circle(0, 0, 32, 0xfacc15, 0.9)
      .setStrokeStyle(2, 0xfef08a, 0.95)
      .setDepth(35);

    this.collectBtnText = this.add
      .text(0, 0, 'F\n수집', {
        fontSize: '12px',
        color: '#0f172a',
        fontStyle: 'bold',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(36);

    // 수조 버튼 (T)
    this.tankBtnBg = this.add
      .circle(0, 0, 32, 0x0f766e, 0.9)
      .setStrokeStyle(2, 0x5eead4, 0.95)
      .setDepth(35);

    this.tankBtnText = this.add
      .text(0, 0, '🪣\n수조(T)', {
        fontSize: '11px',
        color: '#ffffff',
        fontStyle: 'bold',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(36);

    this.harvestBtnBg = this.add
      .rectangle(0, 0, 118, 46, 0x7f1d1d, 0.95)
      .setStrokeStyle(3, 0xfca5a5, 1)
      .setDepth(35)
      .setVisible(false);
    this.harvestBtnText = this.add
      .text(0, 0, '🗡️ 갈무리 (G)', {
        fontSize: '13px',
        color: '#ffffff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(36)
      .setVisible(false);

    this.mineBtnBg = this.add
      .rectangle(0, 0, 128, 48, 0xb45309, 0.96)
      .setStrokeStyle(3, 0xfde68a, 1)
      .setDepth(35)
      .setVisible(false);
    this.mineBtnText = this.add
      .text(0, 0, '⛏️ 광질 (E)', {
        fontSize: '14px',
        color: '#ffffff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(36)
      .setVisible(false);
  }

  private setupMultiTouchInput() {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlock();
      const px = pointer.x;
      const py = pointer.y;

      if (this.menuMode) {
        if (this.time.now < this.menuInputLockedUntil || (this.menuMode === 'upgrade' && this.upgradePilot > 0)) return;
        const target = this.menuTargets.find((item) => item.bounds.contains(px, py));
        target?.action();
        return;
      }

      if (this.gelaton.handlePointer(px, py) || this.mechadion.handlePointer(px, py) || this.baseEntrance.handlePointer(px, py)) return;
      if (this.mx3Boss.handlePointer(px, py, Phaser.Math.Distance.Between(px, py, this.collectBtnBg.x, this.collectBtnBg.y) <= 38)) return;
      if (this.helicoprion.holdingPlayer || this.megalodon.holdingPlayer) {
        if (Phaser.Math.Distance.Between(px, py, this.shootBtnBg.x, this.shootBtnBg.y) <= 48) {
          if (this.megalodon.holdingPlayer) this.megalodon.escapePress();
          else this.helicoprion.escapePress();
        }
        return;
      }

      if (this.shipwreckPortal.hitButton(px, py) && this.useShipwreckPortal()) return;

      if (this.bagText.getBounds().contains(px, py) && this.bagAquarium?.show()) return;

      if (this.shockBtnBg.visible && Phaser.Math.Distance.Between(px, py, this.shockBtnBg.x, this.shockBtnBg.y) <= 34) {
        this.tryElectricShock();
        return;
      }

      if (Phaser.Math.Distance.Between(px, py, this.aimBtnBg.x, this.aimBtnBg.y) <= 34) {
        this.toggleTouchAim();
        return;
      }

      if (
        this.harvestBtnBg.visible &&
        Phaser.Geom.Rectangle.Contains(this.harvestBtnBg.getBounds(), px, py)
      ) {
        this.harvestBtnBg.setScale(0.94);
        this.time.delayedCall(120, () => this.harvestBtnBg.setScale(1));
        this.tryHarvest();
        return;
      }

      if (this.mineBtnBg.visible && Phaser.Geom.Rectangle.Contains(this.mineBtnBg.getBounds(), px, py)) {
        this.mineBtnBg.setScale(0.94);
        this.time.delayedCall(120, () => this.mineBtnBg.setScale(1));
        this.tryMineNearbyOre();
        return;
      }

      // 1) 발사 버튼 체크
      if (Phaser.Math.Distance.Between(px, py, this.shootBtnBg.x, this.shootBtnBg.y) <= 48) {
        this.shootPointerId = pointer.id;
        this.shootHolding = true;
        this.shootBtnBg.setScale(0.92);
        this.fireBullet();
        return;
      }

      // 2) 수집 버튼 체크
      if (Phaser.Math.Distance.Between(px, py, this.collectBtnBg.x, this.collectBtnBg.y) <= 38) {
        this.collectBtnBg.setScale(0.9);
        this.time.delayedCall(120, () => this.collectBtnBg.setScale(1));
        this.tryCollectNearbyFish();
        return;
      }

      // 3) 수조 버튼 체크
      if (Phaser.Math.Distance.Between(px, py, this.tankBtnBg.x, this.tankBtnBg.y) <= 38) {
        this.tankBtnBg.setScale(0.9);
        this.time.delayedCall(120, () => this.tankBtnBg.setScale(1));
        this.emptyBagToTank();
        return;
      }

      // 4) 조이스틱 영역 (화면 왼쪽 절반 또는 조이스틱 근처 터치 시 작동)
      const distToJoy = Phaser.Math.Distance.Between(px, py, this.joyCenter.x, this.joyCenter.y);
      if (this.joyPointerId === null && (distToJoy <= this.joyRadius * 1.8 || px < this.scale.width * 0.5)) {
        this.joyPointerId = pointer.id;
        this.updateJoystick(px, py);
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (pointer.id === this.joyPointerId && pointer.isDown) {
        this.updateJoystick(pointer.x, pointer.y);
      }
    });

    const releasePointer = (pointer: Phaser.Input.Pointer) => {
      if (pointer.id === this.joyPointerId) {
        this.joyPointerId = null;
        this.joyVec.x = 0;
        this.joyVec.y = 0;
        this.joyThumb.setPosition(this.joyCenter.x, this.joyCenter.y);
      }
      if (pointer.id === this.shootPointerId) {
        this.shootPointerId = null;
        this.shootHolding = false;
        this.shootBtnBg.setScale(1);
      }
    };

    this.input.on('pointerup', releasePointer);
    this.input.on('pointerupoutside', releasePointer);
  }

  private updateJoystick(px: number, py: number) {
    const dx = px - this.joyCenter.x;
    const dy = py - this.joyCenter.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= 4) {
      this.joyVec.x = 0;
      this.joyVec.y = 0;
      this.joyThumb.setPosition(this.joyCenter.x, this.joyCenter.y);
      return;
    }

    const clamped = Math.min(dist, this.joyRadius);
    const nx = dx / dist;
    const ny = dy / dist;

    this.joyThumb.setPosition(this.joyCenter.x + nx * clamped, this.joyCenter.y + ny * clamped);
    const strength = clamped / this.joyRadius;
    this.joyVec.x = nx * strength;
    this.joyVec.y = ny * strength;
  }

  private toggleTouchAim() {
    this.touchAimEnabled = !this.touchAimEnabled;
    // 조준을 켤 때 연사 중이던 손가락은 놓은 것으로 처리합니다.
    // 다음 발사 터치 전까지 정밀 사격이 자동으로 나가지 않게 합니다.
    if (this.touchAimEnabled) {
      this.shootPointerId = null;
      this.shootHolding = false;
      this.shootBtnBg.setScale(1);
    }
    this.updateAimingInput();
  }

  private updateAimingInput() {
    const aimDown = Boolean(this.keyZ?.isDown) || this.gamepad.down(PAD.rt);
    if (!aimDown) this.aimLockedUntilRelease = false;
    this.setAiming(this.touchAimEnabled || (aimDown && !this.aimLockedUntilRelease));
  }

  private setAiming(active: boolean) {
    if (this.aiming === active) return;
    this.aiming = active;
    this.aimBtnBg?.setFillStyle(active ? 0xa16207 : 0x334155, 0.95);
    this.aimBtnText?.setText(active ? '🎯\n조준 중' : '🎯\n조준');
    const timeScale = active ? 0.25 : 1;
    this.tweens.timeScale = timeScale;
    this.time.timeScale = timeScale;
    this.aimGraphics.setVisible(active);
    this.aimText.setVisible(active);
    if (!active) this.aimGraphics.clear();
  }

  private releaseAimAfterShot() {
    if (!this.aiming) return;
    this.touchAimEnabled = false;
    this.aimLockedUntilRelease = true;
    this.setAiming(false);
  }

  private drawAimGuide() {
    if (!this.aiming) return;
    const length = Math.hypot(this.scale.width, this.scale.height);
    const endX = this.player.x + this.aimDirection.x * length;
    const endY = this.player.y + this.aimDirection.y * length;
    this.aimGraphics.clear();
    this.aimGraphics.lineStyle(8, 0x0f172a, 0.5);
    this.aimGraphics.lineBetween(this.player.x, this.player.y, endX, endY);
    this.aimGraphics.lineStyle(3, 0xfde047, 0.95);
    this.aimGraphics.lineBetween(this.player.x, this.player.y, endX, endY);
    this.aimGraphics.fillStyle(0xfef08a, 1);
    this.aimGraphics.fillCircle(this.player.x + this.aimDirection.x * 52, this.player.y + this.aimDirection.y * 52, 6);
    this.aimText.setPosition(this.scale.width / 2, Math.max(174, this.scale.height * 0.18));
  }

  private destroyMenu() {
    for (const object of this.menuObjects) object.destroy();
    this.menuObjects = [];
    this.menuTargets = [];
    this.menuSelectionOutline = undefined;
  }

  private addMenuObject<T extends Phaser.GameObjects.GameObject>(object: T): T {
    this.menuObjects.push(object);
    return object;
  }

  private showStartMenu() {
    this.menuMode = 'start';
    this.menuSelection = 0;
    this.menuInputLockedUntil = this.time.now + 250;
    this.pendingZoneTransition = undefined;
    this.rebuildMenu();
  }

  private pollPilotInputs(pads: ArrayLike<Gamepad | null>, deltaMs: number) {
    this.connectedPads = standardPads(pads);
    if (this.menuMode !== 'lobby' && !this.dualControllers.length) return;
    const keys = new Set(this.connectedPads.map(controllerKey));
    for (const key of this.pilotInputs.keys()) if (!keys.has(key)) this.pilotInputs.delete(key);
    for (const pad of this.connectedPads) {
      const key = controllerKey(pad);
      let input = this.pilotInputs.get(key);
      if (!input) {
        input = new GamepadControls();
        this.pilotInputs.set(key, input);
      }
      input.update(pads, deltaMs, pad.index);
      if (this.dualControllers.length && input.justPressed(PAD.a) &&
          !this.dualControllers.some(slot => controllerKey(slot) === key)) {
        const missing = this.dualControllers.findIndex(slot => !keys.has(controllerKey(slot)));
        if (missing >= 0) {
          this.dualControllers[missing] = { index: pad.index, id: pad.id };
          input.consumePresses();
          this.showNotice(`${missing + 1}P 컨트롤러가 다시 연결됐어요.`);
        }
      }
    }
  }

  private inputForPilot(index: number) {
    const slot = this.dualControllers[index];
    return slot && this.pilotInputs.get(controllerKey(slot));
  }

  private showDualLobby() {
    this.lobby = new DualLobby();
    this.lobby.sync(this.connectedPads);
    this.menuMode = 'lobby';
    this.menuInputLockedUntil = this.time.now + 250;
    this.rebuildMenu();
  }

  private buildDualLobby(width: number, height: number) {
    const count = this.lobby.count;
    const addText = (x: number, y: number, text: string, size: number, color = '#e0f2fe') =>
      this.addMenuObject(this.add.text(x, y, text, {
        fontSize: `${size}px`, color, fontStyle: 'bold', align: 'center',
        wordWrap: { width: Math.max(100, width - 28) },
      }).setOrigin(0.5).setDepth(102));
    addText(width / 2, height * 0.14, '듀얼 서바이벌', 29, '#7dd3fc');
    const message = count > 3 ? '컨트롤러를 3대 이하로 연결하세요.'
      : count < 2 ? 'Xbox 컨트롤러 2~3대를 연결하고 버튼을 눌러 주세요.'
      : this.lobby.ready ? '준비 완료 · 1P가 A를 누르면 시작합니다.'
      : '방향키로 자리 선택 · A 확정 · B 취소';
    addText(width / 2, height * 0.26, message, 14);
    const gap = Math.max(6, Math.min(20, width * 0.032));
    const cardWidth = Math.min(218, (width - gap * 4) / 3);
    const cardHeight = Math.min(cardWidth, height * 0.34);
    for (let i = 0; i < 3; i++) {
      const x = width / 2 + (i - 1) * (cardWidth + gap);
      const y = height * 0.52;
      const enabled = count >= 2 && count <= 3 && i < count;
      const slot = this.lobby.slots[i];
      const hovering = this.connectedPads.filter(pad => this.lobby.cursor(pad) === i &&
        !this.lobby.slots.some(real => real && controllerKey(real) === controllerKey(pad)));
      const color = PILOT_COLORS[i];
      const border = this.add.rectangle(x, y, cardWidth, cardHeight, enabled ? 0x102640 : 0x101827)
        .setStrokeStyle(hovering.length ? 5 : 2, enabled ? color : 0x34475a).setDepth(101);
      this.addMenuObject(border);
      const texture = ['submarine-basic-red', 'submarine-basic', 'submarine-basic-blue'][i];
      this.addMenuObject(this.add.image(x, y - cardHeight * 0.02, texture)
        .setDisplaySize(cardWidth * 0.63, cardWidth * 0.34).setDepth(102).setAlpha(enabled ? 1 : 0.23));
      const ink = enabled ? `#${color.toString(16)}` : '#64748b';
      addText(x, y - cardHeight * 0.32, `${i + 1}P`, width > 420 ? 23 : 18, ink);
      addText(x, y + cardHeight * 0.33, slot ? '준비 완료' : enabled ? '자리 선택' : '비활성', width > 420 ? 14 : 11);
      addText(x, y + cardHeight / 2 + 19, PILOT_ROLES[i], width > 420 ? 16 : 12, ink);
    }
    const addButton = (x: number, label: string, active: boolean, action: () => void) => {
      const y = height * 0.85;
      const button = this.addMenuObject(this.add.rectangle(x, y, Math.min(165, width * 0.43), 43, active ? 0x075985 : 0x1e293b)
        .setStrokeStyle(2, active ? 0x7dd3fc : 0x475569).setDepth(101));
      addText(x, y, label, 15, active ? '#e0f2fe' : '#64748b');
      if (active) this.menuTargets.push({ bounds: button.getBounds(), action });
    };
    addButton(width * 0.28, '뒤로', true, () => this.showStartMenu());
    addButton(width * 0.72, '시작하기', this.lobby.ready, () => this.startDualGame());
  }

  private updateDualLobby() {
    const before = JSON.stringify([this.lobby.count, this.lobby.slots]);
    this.lobby.sync(this.connectedPads);
    let redraw = before !== JSON.stringify([this.lobby.count, this.lobby.slots]);
    if (this.time.now >= this.menuInputLockedUntil) {
      for (const pad of this.connectedPads) {
        const controls = this.pilotInputs.get(controllerKey(pad));
        if (!controls) continue;
        if (controls.justPressed(PAD.b)) {
          if (!this.lobby.release(pad)) { this.showStartMenu(); return; }
          redraw = true;
        }
        const step = controls.nav.x || controls.nav.y;
        if (step) { this.lobby.move(pad, step); redraw = true; }
        if (controls.justPressed(PAD.a)) {
          const host = this.lobby.slots[0];
          if (!step && this.lobby.ready && host && controllerKey(pad) === controllerKey(host)
              && this.lobby.cursor(pad) === 0) { this.startDualGame(); return; }
          redraw = this.lobby.assign(pad) || redraw;
        }
      }
    }
    if (redraw) this.rebuildMenu();
  }

  private startDualGame() {
    this.lobby.sync(this.connectedPads);
    if (!this.lobby.ready) return;
    this.dualControllers = this.lobby.slots.filter((slot): slot is ControllerSlot => Boolean(slot));
    this.audio.unlock();
    this.pauseControls?.useSessionOnly();
    this.hostBadge = this.add.text(0, 0, '1P', {
      fontSize: '13px', fontStyle: 'bold', color: '#ff626e', backgroundColor: '#081629',
    }).setOrigin(0.5).setDepth(12);
    this.guests = this.dualControllers.slice(1).map((_, index) => {
      const pilot = index + 1;
      const ship = this.add.image(0, 0, this.pilotTexture('basic', pilot)).setDisplaySize(62, 37);
      const body = this.add.container(this.player.x, this.player.y, [ship]).setDepth(10);
      const label = this.add.text(0, 0, `${pilot + 1}P`, {
        fontSize: '13px', fontStyle: 'bold', color: `#${PILOT_COLORS[pilot].toString(16)}`,
        backgroundColor: '#081629', padding: { x: 3, y: 1 },
      }).setOrigin(0.5).setDepth(12);
      return {
        body, ship, label, equipped: 'basic', stats: newUpgradeStats(), ranks: newRanks(),
        hp: this.maxHp, invulnerable: 1, cooldown: 0, held: 0, wasFiring: false, aim: { x: 1, y: 0 },
        cannon: 0, shockCooldown: 0, rainbowTimer: COMBAT.rainbowRegenSeconds, armor: 0, slow: 0, stun: 0,
      };
    });
    this.placeGuestsNearHost();
    this.applySubmarine();
    this.showUpgradeMenu(0);
    this.updateHud();
  }

  private placeGuestsNearHost() {
    const { width, height } = this.scale;
    this.guests.forEach((pilot, index) => {
      const sign = this.player.x > width / 2 ? -1 : 1;
      const offsets = [[60 * sign, index ? -46 : 44], [0, index ? 58 : -58], [70 * -sign, 0], [0, 0]];
      const positions = offsets.map(([dx, dy]) => ({
        x: Phaser.Math.Clamp(this.player.x + dx, 24, width - 24),
        y: Phaser.Math.Clamp(this.player.y + dy, 24, height - 24),
      }));
      const point = positions.find(pos => !this.isBlockedForPlayer(pos.x, pos.y)) ?? positions[3];
      pilot.body.setPosition(point.x, point.y);
      pilot.label.setPosition(point.x, point.y - 28);
      pilot.invulnerable = Math.max(1, pilot.invulnerable);
      pilot.held = 0;
      pilot.wasFiring = false;
      pilot.cannon = 0;
    });
    this.hostBadge?.setPosition(this.player.x, this.player.y - 29);
    this.teleportGuests = false;
  }

  private updateGuests(dt: number, rawDt: number) {
    if (!this.guests.length) return;
    if (this.teleportGuests) this.placeGuestsNearHost();
    this.hostBadge?.setPosition(this.player.x, this.player.y - 29);
    this.guests.forEach((pilot, index) => {
      const controls = this.inputForPilot(index + 1);
      pilot.invulnerable = Math.max(0, pilot.invulnerable - rawDt);
      pilot.cooldown = Math.max(0, pilot.cooldown - rawDt);
      pilot.shockCooldown = Math.max(0, pilot.shockCooldown - rawDt);
      pilot.armor = Math.max(0, pilot.armor - rawDt);
      pilot.slow = Math.max(0, pilot.slow - rawDt);
      pilot.stun = Math.max(0, pilot.stun - rawDt);
      if (pilot.stats.regenInterval) {
        pilot.stats.regenTimer -= rawDt;
        if (pilot.stats.regenTimer <= 0) {
          pilot.stats.regenTimer = pilot.stats.regenInterval;
          pilot.hp = Math.min(this.maxHp, pilot.hp + pilot.stats.regenAmount);
        }
      }
      if (pilot.equipped === 'rainbow') {
        pilot.rainbowTimer -= rawDt;
        if (pilot.rainbowTimer <= 0) {
          pilot.rainbowTimer = COMBAT.rainbowRegenSeconds;
          pilot.hp = Math.min(this.maxHp, pilot.hp + COMBAT.rainbowRegenAmount);
        }
      }
      if (controls && pilot.stun <= 0) this.updateGuestControls(pilot, controls, dt * (pilot.slow > 0 ? 0.5 : 1), rawDt);
      else { pilot.held = 0; pilot.wasFiring = false; pilot.cannon = 0; }
      pilot.label.setPosition(pilot.body.x, pilot.body.y - 29)
        .setText(`${index + 2}P · ${pilot.hp}/${this.maxHp}${controls ? '' : ' · A로 재연결'}`);
    });
  }

  private moveGuest(pilot: GuestPilot, dx: number, dy: number) {
    const { width, height } = this.scale;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 6));
    for (let i = 0; i < steps; i++) {
      const x = Phaser.Math.Clamp(pilot.body.x + dx / steps, 24, width - 24);
      const y = Phaser.Math.Clamp(pilot.body.y + dy / steps, 24, height - 24);
      if (!this.isBlockedForPlayer(x, pilot.body.y)) pilot.body.x = x;
      if (!this.isBlockedForPlayer(pilot.body.x, y)) pilot.body.y = y;
    }
  }

  private updateGuestControls(pilot: GuestPilot, controls: GamepadControls, dt: number, rawDt: number) {
    const { body, ship, stats, equipped } = pilot;
    const aiming = controls.down(PAD.rt);
    const firing = controls.fireDown;
    const justFired = firing && !pilot.wasFiring;
    const released = !firing && pilot.wasFiring;
    const heldBefore = pilot.held;
    pilot.held = firing ? heldBefore + rawDt : 0;
    pilot.wasFiring = firing;
    const steer = Math.hypot(controls.aim.x, controls.aim.y) ? controls.aim : controls.move;
    const length = Math.hypot(steer.x, steer.y);
    if (length > 0.08) pilot.aim = { x: steer.x / length, y: steer.y / length };
    if (Math.abs(pilot.aim.x) > 0.1) ship.setFlipX(pilot.aim.x < 0);
    const damage = this.bulletDamage * stats.attackMultiplier * shipAttack(equipped);
    const old = { x: body.x, y: body.y };
    if (!aiming) {
      const boost = equipped === 'sword_crusher' ? sawBoost(pilot.held) : 1;
      const speed = 250 * getSubmarine(equipped).speed * boost * this.mechadion.pilotSpeedMultiplier;
      this.moveGuest(pilot, controls.move.x * speed * dt, controls.move.y * speed * dt);
    }

    if (controls.justPressed(PAD.a) && this.zoneIndex !== MX3_ZONE_INDEX) this.tryCollectNearbyFish(body, true);
    if (controls.justPressed(PAD.rb) && pilot.shockCooldown <= 0 && ['electric', 'mega_voltage'].includes(equipped)) {
      const radius = equipped === 'mega_voltage' ? COMBAT.megaShockRadius : COMBAT.shockRadius;
      if (this.shockFishNear(body, radius)) pilot.shockCooldown = COMBAT.shockCooldown;
    }

    const hold = holdWeapon(equipped);
    if (hold && firing) {
      this.drawAndHitHoldWeapon(hold, body, pilot.aim, damage, pilot.cooldown <= 0);
      if (pilot.cooldown <= 0) pilot.cooldown = COMBAT.breathInterval / stats.rapidFireMultiplier;
    } else if (equipped === 'mega_voltage') {
      if (firing) this.drawGuestCharge(pilot);
      if (released) {
        const level = voltChargeLevel(heldBefore);
        if (level === 3) { pilot.cannon = COMBAT.voltCannonSeconds; pilot.cooldown = 0; }
        else this.enqueueVoltShot(body, pilot.aim, level, damage, stats.bulletSpeedMultiplier);
      }
      if (pilot.cannon > 0) {
        pilot.cannon -= rawDt;
        this.drawAndHitVoltCannon(body, pilot.aim, damage * 2, pilot.cooldown <= 0);
        if (pilot.cooldown <= 0) pilot.cooldown = 0.1;
      }
    } else if (equipped === 'sword_crusher') {
      if (justFired && pilot.cooldown <= 0) {
        this.moveGuest(pilot, pilot.aim.x * COMBAT.dashDistance, pilot.aim.y * COMBAT.dashDistance);
        this.guestSawHit(pilot, old, damage, true);
        pilot.cooldown = COMBAT.dashCooldown;
      } else if (firing && pilot.held >= COMBAT.boostDelay && pilot.cooldown <= 0) {
        if (this.guestSawHit(pilot, old, damage, false)) pilot.cooldown = COMBAT.sawCooldown;
      }
    } else if (pilot.cooldown <= 0 && (justFired || (firing && stats.autoFireEnabled))) {
      pilot.cooldown = 0.22 / stats.rapidFireMultiplier;
      this.enqueuePilotShot(body, pilot.aim, weaponForShip(equipped), aiming, damage, stats.bulletSpeedMultiplier);
    }
  }

  private drawGuestCharge(pilot: GuestPilot) {
    const { x, y } = pilot.body;
    const level = voltChargeLevel(pilot.held);
    this.breathGraphics.lineStyle(3, level > 1 ? 0x38bdf8 : 0xfde047, 0.85)
      .strokeCircle(x, y, 24 + Math.min(pilot.held, COMBAT.voltLevel3) * 18);
  }

  private guestSawHit(pilot: GuestPilot, from: { x: number; y: number }, damage: number, dash: boolean) {
    const { x, y } = pilot.body;
    const radius = dash ? 24 : 17;
    this.breathGraphics.lineStyle(dash ? 9 : 4, 0x67e8f9, 0.68).lineBetween(from.x, from.y, x, y);
    let hit = this.damageBossesOnSegment(from.x, from.y, x, y, radius, damage);
    for (const fish of this.fishList) {
      if (fish.stunned || distanceToSegment(fish.sprite.x, fish.sprite.y, from.x, from.y, x, y) > radius + 18) continue;
      this.damageFish(fish, damage);
      hit = true;
    }
    return hit;
  }

  private showUpgradeMenu(stage: number, pendingZone?: { zoneIndex: number; spawnY: number }) {
    this.pauseControls?.setActive(true);
    this.submarinePanel?.setActive(true);
    this.resetHeldInput();
    this.menuMode = 'upgrade';
    this.upgradePilot = 0;
    this.roundChoices.clear();
    this.menuSelection = 0;
    this.menuInputLockedUntil = this.time.now + 250;
    this.menuStage = Phaser.Math.Clamp(stage, 0, 3);
    this.pendingZoneTransition = pendingZone;
    this.rebuildMenu();
  }

  private rebuildMenu() {
    this.destroyMenu();
    if (!this.menuMode) return;
    const { width, height } = this.scale;
    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x020617, 0.96).setDepth(100);
    this.addMenuObject(overlay);

    if (this.menuMode === 'lobby') {
      this.buildDualLobby(width, height);
      return;
    }
    if (this.menuMode === 'start') {
      const compact = height < 520;
      const title = this.add
        .text(width / 2, height * (compact ? 0.13 : 0.23), '🌊 서바이벌오션', {
          fontSize: `${Math.max(30, Math.min(54, width * 0.085))}px`,
          color: '#7dd3fc',
          fontStyle: 'bold',
          align: 'center',
          stroke: '#082f49',
          strokeThickness: 7,
        })
        .setOrigin(0.5)
        .setDepth(101);
      const subtitle = this.add
        .text(width / 2, height * (compact ? 0.27 : 0.35), '바다를 탐험하고 물고기를 수집하세요!\n구역마다 한 번씩 새로운 강화를 고를 수 있습니다.', {
          fontSize: `${Math.max(14, Math.min(21, width * 0.034))}px`,
          color: '#e0f2fe',
          align: 'center',
          lineSpacing: 8,
          wordWrap: { width: Math.max(280, width - 50) },
        })
        .setOrigin(0.5)
        .setDepth(101);
      const buttonWidth = Math.min(360, width - 54);
      const saved = this.savedGame.data;
      const buttonH = Math.min(compact ? 48 : 62, height * 0.13);
      const buttonY = height * (saved ? 0.66 : 0.54);
      const dualY = buttonY + buttonH + 12;
      const button = this.add
        .rectangle(width / 2, buttonY, buttonWidth, buttonH, 0x0284c7, 1)
        .setStrokeStyle(4, 0x7dd3fc, 1)
        .setDepth(101);
      const buttonText = this.add
        .text(width / 2, buttonY, '새 게임 시작', {
          fontSize: `${Math.max(18, Math.min(25, width * 0.045))}px`,
          color: '#ffffff',
          fontStyle: 'bold',
        })
        .setOrigin(0.5)
        .setDepth(102);
      const hint = this.add
        .text(width / 2, dualY + buttonH / 2 + 20, saved ? '새 게임은 다음 저장 시 기존 저장을 덮어씁니다\nXbox: 방향키로 이동 · A 선택' : '터치 / Enter / Xbox A로 시작', { fontSize: '12px', color: '#94a3b8', wordWrap: { width: buttonWidth }, align: 'center' })
        .setOrigin(0.5)
        .setDepth(101);
      this.menuObjects.push(title, subtitle, button, buttonText, hint);
      this.menuTargets.push({ bounds: button.getBounds(), action: () => this.showUpgradeMenu(0) });
      const dualButton = this.add.rectangle(width / 2, dualY, buttonWidth, buttonH, 0x164e63)
        .setStrokeStyle(3, 0x67e8f9).setDepth(101);
      const dualLabel = this.add.text(width / 2, dualY, '듀얼 서바이벌', {
        fontSize: '20px', color: '#ecfeff', fontStyle: 'bold',
      }).setOrigin(0.5).setDepth(102);
      this.menuObjects.push(dualButton, dualLabel);
      this.menuTargets.push({ bounds: dualButton.getBounds(), action: () => this.showDualLobby() });
      if (saved) {
        const continueY = height * 0.47;
        const continueButton = this.add.rectangle(width / 2, continueY, buttonWidth, compact ? 52 : 64, 0x0f766e)
          .setStrokeStyle(3, 0x5eead4).setDepth(101);
        const continueText = this.add.text(width / 2, continueY, `▶ 이어하기 · Lv.${saved.level}`, {
          fontSize: '21px', color: '#ffffff', fontStyle: 'bold',
        }).setOrigin(0.5).setDepth(102);
        const savedText = this.add.text(width / 2, continueY + buttonH / 2 + 10,
          `${ZONES[saved.zoneIndex].name} · ${new Date(saved.savedAt).toLocaleString('ko-KR')}`, {
            fontSize: '12px', color: '#a7f3d0', wordWrap: { width: buttonWidth }, align: 'center',
          }).setOrigin(0.5).setDepth(101);
        this.menuObjects.push(continueButton, continueText, savedText);
        this.menuTargets.unshift({ bounds: continueButton.getBounds(), action: () => this.restoreSave(saved) });
      }
      if (this.savedGame.error) {
        const error = this.add.text(width / 2, height - 18, this.savedGame.error, {
          fontSize: '13px', color: '#fca5a5', wordWrap: { width: buttonWidth }, align: 'center',
        }).setOrigin(0.5).setDepth(101);
        this.menuObjects.push(error);
      }
      return;
    }

    this.buildUpgradeCards(width, height);
  }

  private getUpgradeCardContent() {
    const ranks = this.guests[this.upgradePilot - 1]?.ranks ?? this.upgradeRanks;
    const rapid = [
      ['난사속도 1.1배', '스페이스바·발사 버튼을 길게 누를 때 조금 더 빠르게 발사'],
      ['난사속도 2배', '연속 발사 속도가 2배로 증가'],
      ['난사속도 4배', '연속 발사 속도가 4배로 증가'],
      ['난사속도 11배', '초고속 연사\n대신 공격력 1/2'],
    ];
    const defense = [
      ['방어력 2배', '받는 피해가 절반으로 감소'],
      ['방어력 4배', '받는 피해 감소\n공격력 2배 추가'],
      ['방어력 5배', '20초마다 체력 5 회복'],
      ['방어력 8배', '10초마다 체력 10 회복'],
    ];
    const attack = [
      ['공격력 2배', '총알 한 발의 공격력이 2배'],
      ['공격력 4배', '총알 한 발의 공격력이 4배'],
      ['공격력 5배', '강력한 총알\n대신 누르기 난사 불가'],
      ['공격력 10배', '최강 공격력\n대신 총알 속도 저하'],
    ];
    const rapidRank = Phaser.Math.Clamp(ranks.rapid, 0, 3);
    const defenseRank = Phaser.Math.Clamp(ranks.defense, 0, 3);
    const attackRank = Phaser.Math.Clamp(ranks.attack, 0, 3);
    return [
      { key: 'rapid', rank: rapidRank, icon: '⚡', title: rapid[rapidRank][0], description: rapid[rapidRank][1], color: '#fde047' },
      { key: 'defense', rank: defenseRank, icon: '🛡️', title: defense[defenseRank][0], description: defense[defenseRank][1], color: '#4ade80' },
      { key: 'attack', rank: attackRank, icon: '⚔️', title: attack[attackRank][0], description: attack[attackRank][1], color: '#fb7185' },
      { key: 'skip', rank: 0, icon: '🚫', title: '강화 포기', description: '“강화 따위 필요 없어!”\n이번 강화를 건너뜁니다', color: '#fb923c' },
    ];
  }

  private buildUpgradeCards(width: number, height: number) {
    const stage = this.menuStage;
    const header = this.add
      .text(width / 2, Math.max(44, height * 0.075), `🌊 강화 선택 ${stage + 1}/4`, {
        fontSize: `${Math.max(22, Math.min(34, width * 0.06))}px`,
        color: '#7dd3fc',
        fontStyle: 'bold',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(102);
    const zoneLabel = stage === 0 ? '게임 시작 강화' : `${ZONES[stage].name} 진입 강화`;
    const guide = this.add
      .text(width / 2, Math.max(78, height * 0.13), `${zoneLabel} · ${this.dualControllers.length ? `${this.upgradePilot + 1}P 선택 차례` : '네 가지 중 하나를 고르세요'}`, {
        fontSize: `${Math.max(13, Math.min(18, width * 0.03))}px`,
        color: '#cbd5e1',
      })
      .setOrigin(0.5)
      .setDepth(102);
    this.menuObjects.push(header, guide);

    const gap = Math.max(10, Math.min(22, width * 0.025));
    const cardWidth = Math.min(310, (width - gap * 3) / 2);
    const availableHeight = height - Math.max(135, height * 0.18) - 40;
    const cardHeight = Math.min(220, Math.max(128, (availableHeight - gap) / 2));
    const gridWidth = cardWidth * 2 + gap;
    const gridHeight = cardHeight * 2 + gap;
    const startX = (width - gridWidth) / 2 + cardWidth / 2;
    const startY = Math.max(130, height * 0.18) + (availableHeight - gridHeight) / 2 + cardHeight / 2;
    const cards = this.getUpgradeCardContent();

    cards.forEach((card, index) => {
      const column = index % 2;
      const row = Math.floor(index / 2);
      const x = startX + column * (cardWidth + gap);
      const y = startY + row * (cardHeight + gap);
      const background = this.add
        .rectangle(x, y, cardWidth, cardHeight, 0x0f172a, 0.98)
        .setStrokeStyle(card.rank === 0 ? 4 : 7, UPGRADE_TITLES[card.rank].border, 1)
        .setDepth(101);
      const taken = this.roundChoices.has(`${card.key}:${card.rank}`);
      if (taken) background.setAlpha(0.45);
      const tier = card.rank === 0 || index === 3 ? '' : `\n${UPGRADE_TITLES[card.rank].name}`;
      const text = this.add
        .text(x, y, `${index + 1}. ${card.icon}\n${card.title}${tier}\n\n${taken ? '다른 플레이어가 선택함' : card.description}`, {
          fontSize: `${Math.max(12, Math.min(19, cardWidth * 0.07))}px`,
          color: taken ? '#94a3b8' : card.color,
          fontStyle: 'bold',
          align: 'center',
          lineSpacing: 4,
          wordWrap: { width: cardWidth - 20 },
        })
        .setOrigin(0.5)
        .setDepth(102);
      this.menuObjects.push(background, text);
      this.menuTargets.push({
        bounds: background.getBounds(),
        action: () => this.selectUpgrade(card.key as UpgradeChoice),
      });
    });
  }

  private selectUpgrade(choice: UpgradeChoice) {
    const stage = this.menuStage;
    if (this.dualControllers.length && this.time.now < this.menuInputLockedUntil) return;
    const guest = this.guests[this.upgradePilot - 1];
    const ranks = guest?.ranks ?? this.upgradeRanks;
    const rank = choice === 'skip' ? 0 : Phaser.Math.Clamp(ranks[choice], 0, 3);
    const card = `${choice}:${rank}`;
    if (this.roundChoices.has(card)) return;
    const message = guest ? applyPilotUpgrade(guest.stats, choice, rank) : this.applyUpgrade(choice, rank);
    if (choice !== 'skip') {
      ranks[choice] = Math.min(4, ranks[choice] + 1);
      if (this.dualControllers.length) this.roundChoices.add(card);
    }
    if (choice === 'skip') this.audio.playDenied();
    else this.audio.playLevelUp();
    if (this.upgradePilot + 1 < this.dualControllers.length) {
      this.upgradePilot++;
      this.menuSelection = 0;
      this.menuInputLockedUntil = this.time.now + 250;
      this.rebuildMenu();
      return;
    }
    this.completedUpgradeStages.add(stage);
    const transition = this.pendingZoneTransition;
    this.menuMode = null;
    this.pendingZoneTransition = undefined;
    this.destroyMenu();
    if (transition) this.changeZone(transition.zoneIndex, transition.spawnY);
    this.showNotice(message);
    this.updateHud();
  }

  private applyUpgrade(choice: UpgradeChoice, rank: number): string {
    const stats: UpgradeStats = {
      attackMultiplier: this.attackMultiplier, defenseMultiplier: this.defenseMultiplier,
      rapidFireMultiplier: this.rapidFireMultiplier, bulletSpeedMultiplier: this.bulletSpeedMultiplier,
      autoFireEnabled: this.autoFireEnabled, regenAmount: this.regenAmount, regenInterval: this.regenInterval,
      regenTimer: this.regenTimer,
    };
    const message = applyPilotUpgrade(stats, choice, rank);
    Object.assign(this, stats);
    return message;
  }

  private requestZoneChange(nextIndex: number, spawnY: number) {
    if (nextIndex <= DRAGON_ZONE_INDEX && nextIndex > this.zoneIndex && !this.completedUpgradeStages.has(nextIndex)) {
      this.showUpgradeMenu(nextIndex, { zoneIndex: nextIndex, spawnY });
      return;
    }
    this.changeZone(nextIndex, spawnY);
  }

  private updateMenuKeyboard() {
    if (!this.menuMode) return;
    if (this.menuMode === 'start' && this.keyEnter && Phaser.Input.Keyboard.JustDown(this.keyEnter)) {
      if (this.savedGame.data) this.restoreSave(this.savedGame.data);
      else this.showUpgradeMenu(0);
      return;
    }
    if (this.menuMode === 'upgrade' && this.upgradePilot === 0) {
      const choices: UpgradeChoice[] = ['rapid', 'defense', 'attack', 'skip'];
      this.keyNumbers.forEach((key, index) => {
        if (Phaser.Input.Keyboard.JustDown(key)) this.selectUpgrade(choices[index]);
      });
    }
  }

  private pollGamepad(_time: number, deltaMs: number) {
    const now = Date.now();
    const finished = completeCooking(this.cooking, now);
    if (finished) {
      this.audio.playCollect();
      this.showNotice(`🍳 ${finished.name} 완성! 아이템 보관소에 넣었어요.`);
    }
    this.bagAquarium?.updateCooking(now, finished);
    let pads: ArrayLike<Gamepad | null> = [];
    try {
      if (!document.hidden && document.hasFocus()) pads = navigator.getGamepads?.() ?? [];
    } catch {
      // An embedding page can deny access to gamepads.
    }
    this.pollPilotInputs(pads, deltaMs);
    const host = this.dualControllers[0];
    const index = host ? (this.connectedPads.find(pad => controllerKey(pad) === controllerKey(host))?.index ?? -1) : undefined;
    if (this.gamepad.update(pads, deltaMs, index) && !this.shootHolding && !this.keySpace?.isDown) {
      // Unplugging the pad must not release a charged shot.
      this.fireHeld = 0;
      this.fireWasDown = false;
    }
    if (this.bagAquarium?.handleGamepad(this.gamepad)) {
      this.gamepad.consumePresses();
    } else if (this.submarinePanel?.handleGamepad(this.gamepad) || this.pauseControls?.handleGamepad(this.gamepad)) {
      this.gamepad.consumePresses();
      this.gamepad.cancelMenuPress();
    }
  }

  private startCooking(recipe: Recipe) {
    if (this.cooking.job || !takeIngredients(recipe, this.bag, this.cropInventory)) return false;
    this.cooking.job = { recipeId: recipe.id, readyAt: Date.now() + COOK_TIME_MS };
    this.updateHud();
    return true;
  }

  private consumeMeal(id: string) {
    const healed = eatMeal(this.cooking, id, this.playerHp, this.maxHp);
    if (healed) {
      this.playerHp += healed;
      this.audio.playCollect();
      this.updateHud();
    }
    return healed;
  }

  private updateGamepadMenu() {
    const count = this.menuTargets.length;
    if (!count || this.time.now < this.menuInputLockedUntil) return;
    const controls = this.menuMode === 'upgrade' && this.upgradePilot > 0
      ? this.inputForPilot(this.upgradePilot) : this.gamepad;
    if (!controls) return;
    const { x, y } = controls.nav;
    const confirm = controls.justPressed(PAD.a);
    if (confirm) this.audio.unlock();
    if (x || y) {
      if (this.menuMode === 'upgrade') {
        const column = Phaser.Math.Clamp(this.menuSelection % 2 + x, 0, 1);
        const row = Phaser.Math.Clamp(Math.floor(this.menuSelection / 2) + y, 0, 1);
        this.menuSelection = row * 2 + column;
      } else {
        this.menuSelection = (this.menuSelection + (y || x) + count) % count;
      }
      const bounds = this.menuTargets[this.menuSelection].bounds;
      if (!this.menuSelectionOutline) {
        this.menuSelectionOutline = this.addMenuObject(this.add.rectangle(0, 0, 1, 1)
          .setStrokeStyle(4, 0xfde047).setDepth(103));
      }
      this.menuSelectionOutline.setPosition(bounds.centerX, bounds.centerY)
        .setSize(bounds.width + 7, bounds.height + 7);
    }
    if (confirm) {
      controls.blockFire();
      this.menuTargets[this.menuSelection]?.action();
    }
  }

  private layoutUI(width: number, height: number) {
    this.drawZoneBackdrop();

    // 조이스틱 위치 (좌측 하단)
    const joyX = Math.max(76, Math.min(115, width * 0.2));
    const joyY = height - 86;
    this.joyCenter = { x: joyX, y: joyY };
    this.joyBase.setPosition(joyX, joyY);
    if (this.joyPointerId === null) {
      this.joyThumb.setPosition(joyX, joyY);
    }
    this.joyLabel.setPosition(joyX, joyY + this.joyRadius + 14);

    // 우측 하단 액션 버튼 클러스터 (발사 / 수집 / 수조)
    const shootX = width - Math.max(66, Math.min(95, width * 0.16));
    const shootY = height - 74;
    this.shootBtnBg.setPosition(shootX, shootY);
    this.shootBtnText.setPosition(shootX, shootY);

    const collectX = shootX - 82;
    const collectY = height - 62;
    this.collectBtnBg.setPosition(collectX, collectY);
    this.collectBtnText.setPosition(collectX, collectY);

    const tankX = shootX - 18;
    const tankY = shootY - 82;
    this.tankBtnBg.setPosition(tankX, tankY);
    this.tankBtnText.setPosition(tankX, tankY);

    const aimX = shootX + 6;
    const aimY = shootY - 164;
    this.aimBtnBg.setPosition(aimX, aimY);
    this.aimBtnText.setPosition(aimX, aimY);

    this.shockBtnBg.setPosition(shootX - 78, aimY);
    this.shockBtnText.setPosition(shootX - 78, aimY);
    this.updateShockButton();

    const harvestX = width / 2;
    const harvestY = height - 82;
    this.harvestBtnBg.setPosition(harvestX, harvestY);
    this.harvestBtnText.setPosition(harvestX, harvestY);
    this.mineBtnBg.setPosition(harvestX, harvestY);
    this.mineBtnText.setPosition(harvestX, harvestY);

    this.noticeText.setPosition(width / 2, height - 170);
    this.noticeText.setWordWrapWidth(Math.max(260, width - 40));

    this.player.x = Phaser.Math.Clamp(this.player.x, 24, width - 24);
    this.player.y = Phaser.Math.Clamp(this.player.y, 24, height - 20);
    this.keepPlayerInGlacialPassage();
    this.hudText.setFontSize(width < 640 ? 12 : 15).setWordWrapWidth(Math.max(100, width - 224));
    for (const text of [this.bagText, this.statsText, this.mineralText]) text.setWordWrapWidth(Math.max(200, width - 48));
    this.statsText.setX(14);
    this.mineralText.setX(14);
    this.updateHud();
    this.layoutDragon();
    this.helicoprion?.layout(width, height);
    this.abyssDragon?.layout(width, height);
    this.mx3Boss?.layout();
    this.baseEntrance?.layout();
    this.mechadion?.layout();
    this.gelaton?.layout();
    this.megalodon?.layout();
    this.updateMiningInteraction();
    if (this.menuMode) this.rebuildMenu();
    if (this.guests.length) this.teleportGuests = true;
  }

  private ensureDragonVisual() {
    if (this.zoneIndex !== DRAGON_ZONE_INDEX) return;

    if (this.dragonState === 'respawning') {
      if (!this.dragonRespawnText) {
        this.dragonRespawnText = this.add
          .text(0, 0, '', {
            fontSize: '20px',
            color: '#bfdbfe',
            fontStyle: 'bold',
            backgroundColor: 'rgba(2, 12, 23, 0.82)',
            padding: { x: 14, y: 9 },
            align: 'center',
          })
          .setOrigin(0.5)
          .setDepth(8);
      }
      this.dragonRespawnText.setVisible(true);
      this.layoutDragon();
      return;
    }

    if (!this.dragonSprite) {
      this.dragonSprite = this.add.image(0, 0, 'water_dragon_boss').setDepth(5);
      this.dragonStatusText = this.add
        .text(0, 0, '', {
          fontSize: '16px',
          color: '#e0f2fe',
          fontStyle: 'bold',
          backgroundColor: 'rgba(2, 12, 23, 0.72)',
          padding: { x: 8, y: 5 },
        })
        .setOrigin(0.5)
        .setDepth(8);
    }
    this.dragonSprite.setVisible(true);
    this.dragonStatusText?.setVisible(true);
    this.dragonRespawnText?.setVisible(false);
    this.applyDragonAppearance();
    this.layoutDragon();
    this.refreshDragonUi();
  }

  private layoutDragon() {
    if (this.zoneIndex !== DRAGON_ZONE_INDEX) return;
    const { width, height } = this.scale;

    if (this.dragonSprite?.visible) {
      const source = this.dragonSprite.texture.getSourceImage() as HTMLImageElement;
      const targetWidth = Math.min(width * 0.64, 620);
      const targetHeight = Math.min(height * 0.58, 500);
      const scale = Math.min(targetWidth / source.width, targetHeight / source.height);
      this.dragonSprite.setScale(scale);
      this.dragonSprite.setPosition(width * 0.64, height * 0.49);
      this.dragonStatusText?.setPosition(this.dragonSprite.x, this.dragonSprite.y - this.dragonSprite.displayHeight * 0.48 - 18);
    }

    this.dragonRespawnText?.setPosition(width * 0.64, height * 0.49);
    this.dragonBossText.setPosition(width / 2, 145);
  }

  private applyDragonAppearance() {
    if (!this.dragonSprite || !this.dragonStatusText) return;
    this.dragonSprite.clearTint();
    this.dragonSprite.setAlpha(1);

    if (this.dragonState === 'sleeping') {
      this.dragonSprite.setTint(0x64748b).setAlpha(0.72);
      this.dragonStatusText.setText('💤 잠든 수룡 · 총알을 맞히면 깨어납니다');
    } else if (this.dragonState === 'awake') {
      this.dragonStatusText.setText('🐉 수룡');
    } else if (this.dragonState === 'dead') {
      this.dragonSprite.setTintFill(0x7b8794).setAlpha(0.92);
      this.dragonStatusText.setText(`☠️ 수룡의 사체 · 갈무리 ${this.dragonHarvests}/3`);
    }
  }

  private wakeDragon() {
    if (this.dragonState !== 'sleeping') return;
    this.dragonState = 'awake';
    this.dragonAttackCooldown = 2.5;
    this.applyDragonAppearance();
    this.showNotice('수룡이 깨어났습니다! 공격 전 붉은 위험 표시에서 벗어나세요!');
  }

  private getDragonHitboxes() {
    if (!this.dragonSprite?.visible) return undefined;
    const sprite = this.dragonSprite;
    const direction = sprite.flipX ? -1 : 1;
    const body = new Phaser.Geom.Rectangle(
      sprite.x - sprite.displayWidth * 0.25,
      sprite.y - sprite.displayHeight * 0.23,
      sprite.displayWidth * 0.5,
      sprite.displayHeight * 0.52
    );
    const head = new Phaser.Geom.Circle(
      sprite.x + direction * sprite.displayWidth * 0.27,
      sprite.y - sprite.displayHeight * 0.12,
      Math.min(sprite.displayWidth * 0.095, sprite.displayHeight * 0.16)
    );
    return { body, head };
  }

  private preventPlayerInsideDragon(previousX: number, previousY: number) {
    if (this.zoneIndex !== DRAGON_ZONE_INDEX || this.dragonState === 'respawning') return;
    const hitboxes = this.getDragonHitboxes();
    if (!hitboxes) return;
    const playerRadius = 21;
    const expandedBody = Phaser.Geom.Rectangle.Clone(hitboxes.body);
    Phaser.Geom.Rectangle.Inflate(expandedBody, playerRadius, playerRadius);
    const expandedHead = new Phaser.Geom.Circle(hitboxes.head.x, hitboxes.head.y, hitboxes.head.radius + playerRadius);
    if (
      Phaser.Geom.Rectangle.Contains(expandedBody, this.player.x, this.player.y) ||
      Phaser.Geom.Circle.Contains(expandedHead, this.player.x, this.player.y)
    ) {
      this.player.setPosition(previousX, previousY);
    }
  }

  private damageDragon(amount: number, critical = false, hitX?: number, hitY?: number) {
    if (this.dragonState === 'sleeping') this.wakeDragon();
    if (this.dragonState !== 'awake') return;
    this.dragonHp = Math.max(0, this.dragonHp - amount);
    this.audio.playHit();
    if (critical && hitX !== undefined && hitY !== undefined) {
      const text = this.add
        .text(hitX, hitY - 10, `크리티컬!  -${Math.round(amount)}`, {
          fontSize: '12px',
          color: '#fde047',
          fontStyle: 'bold',
          stroke: '#7c2d12',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setDepth(42);
      this.tweens.add({
        targets: text,
        y: hitY - 42,
        alpha: 0,
        duration: 720,
        ease: 'Cubic.Out',
        onComplete: () => text.destroy(),
      });
    }
    if (this.dragonHp <= 0) this.defeatDragon();
    this.refreshDragonUi();
  }

  private defeatDragon() {
    this.dragonState = 'dead';
    this.dragonHarvests = 0;
    if (this.dragonSprite) {
      this.tweens.killTweensOf(this.dragonSprite);
      this.dragonSprite.setAngle(0);
    }
    this.clearDragonDanger();
    this.audio.playBossVictory();
    this.applyDragonAppearance();
    const firstKill = !this.dragonPassUnlocked;
    // 첫 토벌부터 아래 통로가 영구히 열립니다. 갈무리는 전리품용으로만 남습니다.
    this.dragonPassUnlocked = true;
    this.showNotice(firstKill
      ? '수룡 토벌 성공! 🔓 이제 언제든 빙하수 골짜기로 내려갈 수 있습니다.\n회색 사체 가까이에서 갈무리 버튼을 누르세요. (총 3회)'
      : '수룡 토벌 성공! 회색 사체 가까이에서 갈무리 버튼을 누르세요. (총 3회)');
  }

  private startDragonAttack() {
    if (this.dragonState !== 'awake' || !this.dragonSprite || this.zoneIndex !== DRAGON_ZONE_INDEX) return;
    const { width, height } = this.scale;
    const attacks: DragonAttack[] = ['breath', 'arm', 'tail'];
    const availableAttacks = attacks.filter((candidate) => candidate !== this.lastDragonAttack);
    const attack = Phaser.Utils.Array.GetRandom<DragonAttack>(availableAttacks);
    this.lastDragonAttack = attack;
    const targetX = Phaser.Math.Clamp(this.player.x, 28, width - 28);
    const targetY = Phaser.Math.Clamp(this.player.y, 90, height - 35);
    let shape: Phaser.Geom.Rectangle | Phaser.Geom.Circle | Phaser.Geom.Polygon;

    const headDirection = targetX < this.dragonSprite.x ? -1 : 1;
    this.dragonSprite.setFlipX(headDirection < 0);

    if (attack === 'breath') {
      const mouthX = this.dragonSprite.x + headDirection * this.dragonSprite.displayWidth * 0.28;
      const mouthY = this.dragonSprite.y - this.dragonSprite.displayHeight * 0.12;
      shape = this.createDragonBeam(mouthX, mouthY, targetX, targetY, Math.hypot(width, height) * 1.25, 105);
      const angle = Phaser.Math.RadToDeg(Math.atan2(targetY - mouthY, targetX - mouthX));
      const visualAngle = headDirection < 0 ? angle - 180 : angle;
      this.tweens.add({
        targets: this.dragonSprite,
        angle: Phaser.Math.Clamp(visualAngle * 0.12, -9, 9),
        duration: 180,
        ease: 'Sine.easeOut',
      });
      this.dragonDangerText.setPosition((mouthX + targetX) / 2, (mouthY + targetY) / 2);
    } else if (attack === 'arm') {
      shape = new Phaser.Geom.Circle(targetX, targetY, Math.min(105, width * 0.22));
      this.dragonDangerText.setPosition(shape.x, shape.y);
      this.tweens.add({
        targets: this.dragonSprite,
        y: this.dragonSprite.y - 12,
        duration: 150,
        yoyo: true,
        repeat: 1,
        ease: 'Sine.easeInOut',
      });
    } else {
      shape = new Phaser.Geom.Circle(targetX, targetY, Math.min(125, width * 0.26));
      this.dragonDangerText.setPosition(shape.x, shape.y);
      const twitchAngle = headDirection < 0 ? -6 : 6;
      this.tweens.add({
        targets: this.dragonSprite,
        angle: twitchAngle,
        duration: 105,
        yoyo: true,
        repeat: 2,
        ease: 'Sine.easeInOut',
      });
    }

    this.dragonDanger = { type: attack, shape, damage: DRAGON_ATTACK_DAMAGE, timer: 1.15, targetX, targetY };
    this.drawDragonDanger();
    this.dragonDangerText.setVisible(true);
  }

  private createDragonBeam(
    startX: number,
    startY: number,
    targetX: number,
    targetY: number,
    length: number,
    beamWidth: number
  ): Phaser.Geom.Polygon {
    const dx = targetX - startX;
    const dy = targetY - startY;
    const distance = Math.hypot(dx, dy) || 1;
    const ux = dx / distance;
    const uy = dy / distance;
    const px = -uy * (beamWidth / 2);
    const py = ux * (beamWidth / 2);
    const endX = startX + ux * length;
    const endY = startY + uy * length;
    return new Phaser.Geom.Polygon([
      new Phaser.Geom.Point(startX + px, startY + py),
      new Phaser.Geom.Point(endX + px, endY + py),
      new Phaser.Geom.Point(endX - px, endY - py),
      new Phaser.Geom.Point(startX - px, startY - py),
    ]);
  }

  private drawDragonDanger() {
    this.dragonDangerGraphics.clear();
    if (!this.dragonDanger) return;
    this.dragonDangerGraphics.fillStyle(0xef4444, 0.34);
    this.dragonDangerGraphics.lineStyle(4, 0xff1f1f, 0.95);
    const shape = this.dragonDanger.shape;
    if (shape instanceof Phaser.Geom.Rectangle) {
      this.dragonDangerGraphics.fillRectShape(shape).strokeRectShape(shape);
    } else if (shape instanceof Phaser.Geom.Circle) {
      this.dragonDangerGraphics.fillCircleShape(shape).strokeCircleShape(shape);
    } else {
      this.dragonDangerGraphics.fillPoints(shape.points, true).strokePoints(shape.points, true);
    }
  }

  private executeDragonAttack() {
    if (!this.dragonDanger) return;
    const { type, shape, damage, targetX, targetY } = this.dragonDanger;
    const hit =
      shape instanceof Phaser.Geom.Rectangle
        ? Phaser.Geom.Rectangle.Contains(shape, this.player.x, this.player.y)
        : shape instanceof Phaser.Geom.Circle
          ? Phaser.Geom.Circle.Contains(shape, this.player.x, this.player.y)
          : Phaser.Geom.Polygon.Contains(shape, this.player.x, this.player.y);
    const color = type === 'breath' ? 0x38bdf8 : 0xf97316;
    const effect = this.add.graphics().setDepth(8);
    effect.fillStyle(color, 0.72);
    if (shape instanceof Phaser.Geom.Rectangle) effect.fillRectShape(shape);
    else if (shape instanceof Phaser.Geom.Circle) effect.fillCircleShape(shape);
    else effect.fillPoints(shape.points, true);
    this.tweens.add({ targets: effect, alpha: 0, duration: 360, onComplete: () => effect.destroy() });

    if (type === 'arm') this.playDragonArmSlam(targetX, targetY);
    else if (type === 'tail') this.playDragonTailSwing(targetX, targetY);
    else if (this.dragonSprite) {
      this.tweens.add({
        targets: this.dragonSprite,
        x: this.dragonSprite.x + (this.dragonSprite.flipX ? 8 : -8),
        duration: 90,
        yoyo: true,
        onComplete: () => this.dragonSprite?.setAngle(0),
      });
    }
    if (hit) {
      const attackName = type === 'breath' ? '푸른 빛의 브레스' : type === 'arm' ? '팔 휘두르기' : '꼬리 휘두르기';
      this.damagePlayer(damage, `수룡의 ${attackName}`);
    }
    this.clearDragonDanger();
    this.dragonAttackCooldown = 0;
  }

  private playDragonArmSlam(targetX: number, targetY: number) {
    const arm = this.add
      .rectangle(targetX, targetY - 145, 34, 150, 0xf97316, 0.88)
      .setOrigin(0.5, 1)
      .setStrokeStyle(4, 0xfed7aa, 0.95)
      .setDepth(9);
    const claw = this.add.circle(targetX, targetY - 145, 28, 0xfb923c, 0.9).setDepth(9);
    this.tweens.add({
      targets: [arm, claw],
      y: targetY + 18,
      duration: 180,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        arm.destroy();
        claw.destroy();
        this.dragonSprite?.setAngle(0);
      },
    });
  }

  private playDragonTailSwing(targetX: number, targetY: number) {
    if (!this.dragonSprite) return;
    const direction = this.dragonSprite.flipX ? 1 : -1;
    const tailX = this.dragonSprite.x + direction * this.dragonSprite.displayWidth * 0.32;
    const tailY = this.dragonSprite.y + this.dragonSprite.displayHeight * 0.05;
    const curve = new Phaser.Curves.QuadraticBezier(
      new Phaser.Math.Vector2(tailX, tailY),
      new Phaser.Math.Vector2((tailX + targetX) / 2, Math.min(tailY, targetY) - 110),
      new Phaser.Math.Vector2(targetX, targetY)
    );
    const tailEffect = this.add.graphics().setDepth(9);
    tailEffect.lineStyle(26, 0x0f766e, 0.9).strokePoints(curve.getPoints(28), false);
    tailEffect.lineStyle(5, 0x5eead4, 0.95).strokePoints(curve.getPoints(28), false);
    this.tweens.add({ targets: tailEffect, alpha: 0, duration: 320, onComplete: () => tailEffect.destroy() });
    this.tweens.add({
      targets: this.dragonSprite,
      angle: this.dragonSprite.flipX ? 12 : -12,
      duration: 110,
      yoyo: true,
      onComplete: () => this.dragonSprite?.setAngle(0),
    });
  }

  private clearDragonDanger() {
    this.dragonDanger = undefined;
    this.dragonDangerGraphics?.clear();
    this.dragonDangerText?.setVisible(false);
  }

  private tryHarvest() {
    if (this.zoneIndex === NEST_ZONE_INDEX) this.helicoprion.tryHarvest();
    else if (this.zoneIndex === ABYSS_ZONE_INDEX) this.abyssDragon.tryHarvest();
    else if (this.zoneIndex === WAREHOUSE_ZONE) this.gelaton.tryHarvest();
    else if (this.zoneIndex === DEATH_VALLEY_ZONE) this.megalodon.tryHarvest();
    else this.tryHarvestDragon();
  }

  private tryHarvestDragon() {
    if (this.zoneIndex !== DRAGON_ZONE_INDEX || this.dragonState !== 'dead' || this.dragonHarvests >= 3 || !this.dragonSprite) return;
    const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.dragonSprite.x, this.dragonSprite.y);
    if (distance > Math.max(150, this.dragonSprite.displayWidth * 0.42)) {
      this.audio.playDenied();
      this.showNotice('수룡의 사체에 더 가까이 가야 갈무리할 수 있어요.');
      return;
    }

    const rewards = ['수룡의 비늘', '수룡의 머리뼈', '수룡의 비늘'];
    const reward = rewards[this.dragonHarvests];
    this.dragonHarvests += 1;
    this.dragonLoot.push(reward);
    this.audio.playCollect();
    this.showDragonLoot(reward);
    this.applyDragonAppearance();
    if (this.dragonHarvests >= 3) {
      this.showNotice(`${reward} 획득! 갈무리 3/3`);
      this.time.delayedCall(450, () => this.beginDragonRespawn());
    } else {
      this.showNotice(`${reward} 획득! 갈무리 ${this.dragonHarvests}/3`);
    }
    this.updateHud();
  }

  private showDragonLoot(reward: string) {
    const key = reward === '수룡의 머리뼈' ? 'water_dragon_skull' : 'water_dragon_scales';
    const icon = this.add.image(this.player.x, this.player.y - 45, key).setDepth(45);
    const source = icon.texture.getSourceImage() as HTMLImageElement;
    icon.setScale(Math.min(68 / source.width, 68 / source.height));
    this.tweens.add({
      targets: icon,
      y: icon.y - 55,
      alpha: 0,
      duration: 1200,
      ease: 'Cubic.easeOut',
      onComplete: () => icon.destroy(),
    });
  }

  private beginDragonRespawn() {
    this.dragonSprite?.destroy();
    this.dragonStatusText?.destroy();
    this.dragonSprite = undefined;
    this.dragonStatusText = undefined;
    this.dragonState = 'respawning';
    this.dragonRespawnRemaining = DRAGON_RESPAWN_SECONDS;
    this.harvestBtnBg.setVisible(false);
    this.harvestBtnText.setVisible(false);
    this.ensureDragonVisual();
    this.showNotice('갈무리를 마쳤습니다. 수룡은 5분 뒤 이 자리에서 부활합니다.');
  }

  private updateDragon(dt: number) {
    if (this.dragonState === 'respawning') {
      this.dragonRespawnRemaining = Math.max(0, this.dragonRespawnRemaining - dt);
      if (this.dragonRespawnRemaining <= 0) {
        this.dragonState = 'sleeping';
        this.dragonHp = DRAGON_MAX_HP;
        this.dragonHarvests = 0;
        this.dragonRespawnText?.destroy();
        this.dragonRespawnText = undefined;
        if (this.zoneIndex === DRAGON_ZONE_INDEX) {
          this.ensureDragonVisual();
          this.showNotice('수룡이 다시 부활해 잠들었습니다.');
        }
      } else if (this.zoneIndex === DRAGON_ZONE_INDEX) {
        const seconds = Math.ceil(this.dragonRespawnRemaining);
        const minutes = Math.floor(seconds / 60);
        const remain = seconds % 60;
        this.dragonRespawnText?.setText(`🐉 수룡 부활까지\n${String(minutes).padStart(2, '0')}:${String(remain).padStart(2, '0')}`);
      }
    }

    if (this.zoneIndex !== DRAGON_ZONE_INDEX) return;
    if (this.dragonState === 'awake') {
      if (this.dragonDanger) {
        this.dragonDanger.timer -= dt;
        this.dragonDangerText.setAlpha(0.65 + Math.sin(this.dragonDanger.timer * 24) * 0.35);
        if (this.dragonDanger.timer <= 0) this.executeDragonAttack();
      } else {
        this.dragonAttackCooldown -= dt;
        if (this.dragonAttackCooldown <= 0) this.startDragonAttack();
      }
    }

    const closeEnough =
      this.dragonState === 'dead' &&
      !!this.dragonSprite &&
      Phaser.Math.Distance.Between(this.player.x, this.player.y, this.dragonSprite.x, this.dragonSprite.y) <=
        Math.max(150, this.dragonSprite.displayWidth * 0.42);
    this.harvestBtnBg.setVisible(closeEnough);
    this.harvestBtnText.setVisible(closeEnough);
    this.refreshDragonUi();
  }

  private refreshDragonUi() {
    const showBar = this.zoneIndex === DRAGON_ZONE_INDEX && this.dragonState === 'awake';
    this.dragonBossText.setVisible(showBar);
    if (showBar) {
      this.refreshDragonBossBar();
    } else {
      this.dragonBossBar.clear();
    }
  }

  private refreshDragonBossBar() {
    if (this.zoneIndex !== DRAGON_ZONE_INDEX || this.dragonState !== 'awake') return;
    this.dragonBossText.setVisible(true);
    const width = this.scale.width;
    const barWidth = Math.min(width - 48, 560);
    const x = (width - barWidth) / 2;
    const y = 118;
    const ratio = Phaser.Math.Clamp(this.dragonHp / DRAGON_MAX_HP, 0, 1);
    this.dragonBossBar.clear();
    this.dragonBossBar.fillStyle(0x1f2937, 0.95).fillRoundedRect(x, y, barWidth, 18, 7);
    this.dragonBossBar.fillStyle(0xdc2626, 1).fillRoundedRect(x + 3, y + 3, (barWidth - 6) * ratio, 12, 5);
    this.dragonBossText.setText(`수룡  ${this.dragonHp}/${DRAGON_MAX_HP}`);
  }

  private setDragonZoneVisibility(visible: boolean) {
    this.dragonSprite?.setVisible(visible);
    this.dragonStatusText?.setVisible(visible);
    this.dragonRespawnText?.setVisible(visible && this.dragonState === 'respawning');
    if (!visible) {
      this.clearDragonDanger();
      this.dragonBossBar.clear();
      this.dragonBossText.setVisible(false);
      this.harvestBtnBg.setVisible(false);
      this.harvestBtnText.setVisible(false);
    }
  }

  private bagFishArt(name: string) {
    const spec = [...SHALLOW_FISH, ...MID_FISH, ...DEEP_FISH, ...GLACIAL_FISH, ...UNDERWORLD_2F_FISH]
      .find(fish => fish.name === name);
    if (!spec || !this.textures.exists(spec.key)) return;
    const src = this.fishArtSrc(spec.key);
    if (src) return { src, facesLeft: this.fishArtworkFacesLeft(spec) };
  }

  /**
   * 수조(HTML)에 쓸 물고기 그림 주소. 큰 PNG는 Phaser가 blob: 주소로 읽은 뒤 바로 해제하므로
   * 그 주소를 그대로 쓰면 그림이 안 보입니다. 이미 읽은 그림을 data URL로 한 번 복사해 둡니다.
   */
  private fishArtSrc(key: string): string | undefined {
    const cached = this.fishArtCache.get(key);
    if (cached) return cached;
    const image = this.textures.get(key).getSourceImage();
    if (!(image instanceof HTMLImageElement || image instanceof HTMLCanvasElement)) return;
    let src = image instanceof HTMLImageElement ? image.currentSrc || image.src : '';
    if (!src.startsWith('data:')) {
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d');
      if (!context || !canvas.width || !canvas.height) return;
      context.drawImage(image, 0, 0);
      src = canvas.toDataURL('image/png');
    }
    this.fishArtCache.set(key, src);
    return src;
  }

  private emptyBagToTank() {
    if (this.bag.length === 0) {
      this.audio.playDenied();
      this.showNotice('가방이 이미 비어 있어요!');
      return;
    }
    const count = this.bag.length;
    this.bag = [];
    if (count >= this.maxBag) {
      if (this.level < this.maxLevel) {
        this.level += 1;
        this.audio.playLevelUp();
        this.showNotice(`가득 찬 가방(${count}마리)을 수조에 비워 레벨 업! ⭐ Lv.${this.level}/${this.maxLevel}`);
      } else {
        this.audio.playTank();
        this.showNotice(`최대 레벨(Lv.${this.maxLevel})이에요! 가방(${count}마리)을 수조에 비웠습니다.`);
      }
    } else {
      this.audio.playTank();
      this.showNotice(`수조에 ${count}마리를 비웠어요! (${this.maxBag}마리 가득 채워 비우면 Lv UP)`);
    }
    this.updateHud();
  }

  private drawZoneBackdrop() {
    const { width, height } = this.scale;
    const zone = ZONES[this.zoneIndex];

    this.bgGraphics.clear();
    this.bgGraphics.fillGradientStyle(zone.topColor, zone.topColor, zone.bottomColor, zone.bottomColor, 1);
    this.bgGraphics.fillRect(0, 0, width, height);

    const nest = this.zoneIndex === NEST_ZONE_INDEX;
    const passageWalls = GLACIAL_PASSAGE_WALLS[this.zoneIndex];
    this.zoneScenery.show(zone.background, width, height, nest ? 'sediment' : passageWalls ? 'ice' : undefined, zone.backgroundFocusX);
    this.ventBubbles.clear();
    this.ventMouth = this.zoneIndex === ABYSS_ZONE_INDEX ? this.zoneScenery.backdropPoint(0.49, 0.46) : undefined;
    this.nestShipwreck.setVisible(nest);
    this.shipwreckPortal.hide();
    this.decoGraphics.clear();

    this.layoutOreNodes(width, height);

    const g = this.decoGraphics;
    const valleyPassage = this.zoneIndex === RUINED_PASSAGE_ZONE;
    const valley = this.zoneIndex === DEATH_VALLEY_ZONE;
    const unlockedDeep = this.zoneIndex === DEEP_ZONE && deathValleyUnlocked(this.helicoprion.snapshot());
    if (valleyPassage || valley || unlockedDeep) {
      const y = height * 0.54;
      g.fillStyle(0x7bd9e4, 0.86);
      if (valleyPassage || valley) g.fillTriangle(7, y, 24, y - 9, 24, y + 9);
      if (valleyPassage || unlockedDeep) g.fillTriangle(width - 7, y, width - 24, y - 9, width - 24, y + 9);
    }
    if (this.zoneIndex === 0 && baseEntranceUnlocked(this.mx3Boss.snapshot())) {
      g.fillStyle(0x67e8f9, 0.24).fillCircle(15, height * 0.54, 17);
      g.fillStyle(0xa5f3fc, 0.9).fillTriangle(6, height * 0.54, 24, height * 0.54 - 9, 24, height * 0.54 + 9);
    } else if (this.zoneIndex === SHIPWRECK_ZONE_INDEX && warehouseUnlocked(this.baseEntrance.snapshot())) {
      g.fillStyle(0x67e8f9, 0.24).fillCircle(15, height * 0.58, 17);
      g.fillStyle(0xa5f3fc, 0.9).fillTriangle(6, height * 0.58, 24, height * 0.58 - 9, 24, height * 0.58 + 9);
    } else if (this.zoneIndex === WAREHOUSE_ZONE) {
      g.fillStyle(0x67e8f9, 0.24).fillCircle(width - 15, height * 0.58, 17);
      g.fillStyle(0xa5f3fc, 0.9).fillTriangle(width - 6, height * 0.58, width - 24, height * 0.58 - 9, width - 24, height * 0.58 + 9);
    } else if (this.zoneIndex === DRAGON_ZONE_INDEX) {
      g.fillStyle(0xef4444, 0.19).fillCircle(width - 50, height - 24, 22);
      g.fillStyle(0xf87171, 0.8).fillCircle(width - 50, height - 24, 8);
    } else if (this.zoneIndex === GLACIAL_ZONE_INDEX) {
      g.fillStyle(0xa5f3fc, 0.9).fillTriangle(14, height * 0.45, 29, height * 0.43, 29, height * 0.47);
    } else if (this.zoneIndex === UNDERWORLD_2F_ZONE_INDEX) {
      g.fillStyle(0xfacc15, 0.12).fillTriangle(width, height * 0.39, width - 84, height * 0.52, width, height * 0.65);
      g.fillStyle(0xfde68a, 0.82).fillTriangle(width - 6, height * 0.52, width - 26, height * 0.50, width - 26, height * 0.54);
    } else if (nest) {
      HelicoprionBoss.drawNest(g, this.zoneScenery.terrainShape, this.nestShipwreck, width, height);
    } else if (this.zoneIndex === MX3_ZONE_INDEX) {
      const x = width / 2;
      g.fillStyle(0xa5f3fc, 0.85).fillTriangle(x - 10, 18, x + 10, 18, x, 6);
    } else if (passageWalls) {
      this.drawGlacialPassage(width, height, passageWalls);
    }
    this.placeSuspiciousGrass(width, height);
  }

  private updateVentBubbles() {
    if (!this.ventMouth) return;
    const { x, y } = this.ventMouth;
    const { width, height } = this.scale;
    const spread = Math.min(width * 0.07, height * 0.11);
    const bubbles = this.ventBubbles.clear();

    for (let i = 0; i < 15; i++) {
      const rise = (this.gameClock * (0.16 + (i % 3) * 0.025) + i / 15) % 1;
      const sway = Math.sin(i * 2.4 + this.gameClock * 1.35 + rise * 4);
      const px = x + spread * sway * (0.08 + rise * 0.92);
      const py = y - rise * (y + height * 0.06);
      const radius = (1.15 + (i % 4) * 0.54) * (1 + rise * 1.25);
      const alpha = 0.48 * Math.sin(Math.PI * rise);
      bubbles.lineStyle(1, 0xaadff3, alpha).strokeCircle(px, py, radius);
      bubbles.fillStyle(0xe0f7ff, alpha).fillCircle(px - radius * 0.3, py - radius * 0.52, Math.max(0.55, radius * 0.21));
    }
  }

  private refreshShipwreckPortal() {
    const inside = this.zoneIndex === SHIPWRECK_ZONE_INDEX;
    if (!inside && (this.zoneIndex !== NEST_ZONE_INDEX || !this.helicoprion.shipwreckUnlocked)) {
      this.shipwreckPortal.hide();
      return;
    }
    const { width, height } = this.scale;
    const wreck = this.nestShipwreck;
    const radius = Math.min(width * 0.21, height * 0.20, 175);
    const x = inside ? width * 0.18 : wreck.x - wreck.displayWidth * 0.035;
    const y = inside ? height * 0.49 : wreck.y - wreck.displayHeight * 0.27 - radius * 0.22;
    this.shipwreckPortal.draw(x, y, radius, this.gameClock, inside, this.player, !this.helicoprion.holdingPlayer);
  }

  private useShipwreckPortal(): boolean {
    this.refreshShipwreckPortal();
    if (!this.shipwreckPortal.ready) return false;
    const { width, height } = this.scale;
    const inside = this.zoneIndex === SHIPWRECK_ZONE_INDEX;
    for (const bullet of this.bullets) bullet.gfx.destroy();
    this.bullets = [];
    this.resetHeldInput();
    this.player.x = width * (inside ? 0.67 : 0.48);
    this.changeZone(inside ? NEST_ZONE_INDEX : SHIPWRECK_ZONE_INDEX, height * (inside ? 0.53 : 0.49));
    this.refreshShipwreckPortal();
    return true;
  }

  /** 현재 구역 풀의 상태와 수확 지점(풀 가운데) */
  private zoneGrasses(width = this.scale.width, height = this.scale.height): Array<{ state: GrassState; x: number; y: number; index: number }> {
    const layout = GRASS_LAYOUT[this.zoneIndex];
    if (!layout) return [];
    return layout.xs.flatMap((x, index) => {
      const state = this.grassStates.find(grass => grass.id === `${this.zoneIndex}-${index}`);
      return state ? [{ state, x: width * x, y: height - layout.floor - 36, index }] : [];
    });
  }

  /** 수상한 풀 3포기를 현재 구역 바닥에 세웁니다(해당 구역이 아니면 숨김). 다 캔 풀은 시들어 보입니다. */
  private placeSuspiciousGrass(width: number, height: number) {
    const layout = GRASS_LAYOUT[this.zoneIndex];
    const grasses = this.zoneGrasses(width, height);
    this.grassImages.forEach((img, index) => {
      const grass = grasses.find(item => item.index === index);
      if (!layout || !grass) {
        img.setVisible(false);
        return;
      }
      const size = index === 1 ? 92 : 78;
      const withered = grass.state.remaining <= 0;
      img.setPosition(grass.x, height - layout.floor + 4)
        .setDisplaySize(size * (320 / 237), withered ? size * 0.55 : size)
        .setFlipX(index === 2)
        .setAlpha(withered ? 0.55 : 1)
        .setVisible(true);
      if (withered) img.setTint(0x78716c);
      else img.clearTint();
    });
  }


  private drawGlacialPassage(width: number, height: number, walls: readonly (readonly (readonly [number, number])[])[]) {
    const g = this.decoGraphics;
    const terrain = this.zoneScenery.terrainShape;
    terrain.fillStyle(0xffffff).beginPath();
    for (const wall of walls) {
      const points = wall.map(([x, y]) => new Phaser.Geom.Point(x * width, y * height));
      const [first, ...rest] = points;
      terrain.moveTo(first.x, first.y);
      for (const point of rest) terrain.lineTo(point.x, point.y);
      terrain.closePath();
      g.lineStyle(2, 0xa5e4fb, 0.46).strokePoints(points, true);
    }
    terrain.fillPath();
    const x = width * 0.45;
    const y = height - 8;
    if (this.zoneIndex === FIRST_GLACIAL_PASSAGE) {
      g.fillStyle(0xa5f3fc).fillTriangle(x - 10, y - 12, x + 10, y - 12, x, y);
      const edgeX = width - 11;
      const edgeY = height * 0.45;
      g.fillStyle(0xa5f3fc).fillTriangle(edgeX - 12, edgeY - 10, edgeX - 12, edgeY + 10, edgeX, edgeY);
    } else {
      g.fillStyle(0xa5f3fc).fillTriangle(x - 10, 18, x + 10, 18, x, 6);
      g.fillTriangle(x - 10, y - 12, x + 10, y - 12, x, y);
    }
  }

  private keepPlayerInGlacialPassage() {
    const { width, height } = this.scale;
    if (hitsGlacialWall(this.zoneIndex, this.player.x, this.player.y, width, height)) {
      this.player.setPosition(width * 0.45, height * 0.76);
    }
  }

  private ensureOreNodes() {
    // 예전 저장의 채굴 횟수와 재생 시간은 유지하고 없는 바위만 추가합니다.
    for (const id of ORE_IDS) {
      if (!this.oreNodes.some(ore => ore.id === id)) {
        this.oreNodes.push({ id, x: 0, y: 0, remaining: ORE_MINES_PER_NODE, respawnRemaining: 0 });
      }
    }
  }

  private layoutOreNodes(width: number, height: number) {
    for (const sprite of this.oreSprites.values()) sprite.setVisible(false);
    this.oreGlints.clear();
    const layout = ORE_LAYOUT[this.zoneIndex];
    if (!layout) return;

    this.ensureOreNodes();
    const rockWidth = Math.min(104, width * 0.26, height * 0.19);
    const inset = Math.max(48, rockWidth * 0.51 + 3);
    for (const ore of this.oreNodes) {
      const spot = layout[ore.id];
      const sprite = this.oreSprites.get(ore.id);
      if (!spot || !sprite) continue;

      ore.x = spot.side === 'left' ? inset : width - inset;
      ore.y = spot.y * height;
      sprite.setTexture(ore.remaining > 0 ? 'ore-boulder' : 'ore-boulder-depleted')
        .setPosition(ore.x, ore.y)
        .setScale(rockWidth / sprite.width)
        .setFlipX(spot.side === 'left' || ore.id === 'uw2_b' || ore.id === 'uw2_d')
        .setVisible(true);
    }
  }

  /** 현재 구역에 있는 광석바위 */
  private zoneOres(zone = this.zoneIndex): OreNode[] {
    const layout = ORE_LAYOUT[zone];
    return layout ? this.oreNodes.filter(ore => layout[ore.id]) : [];
  }

  private updateOreGlints() {
    if (!ORE_LAYOUT[this.zoneIndex]) return;
    const g = this.oreGlints.clear();
    for (const [index, ore] of this.zoneOres().entries()) {
      const sprite = this.oreSprites.get(ore.id);
      if (ore.remaining <= 0 || !sprite?.visible) continue;
      for (const [facet, glint] of ORE_CRYSTAL_GLINTS.entries()) {
        const wave = (Math.sin(this.gameClock * 2.7 + index * 1.4 + facet * 2.1) + 1) / 2;
        const shine = wave ** 5;
        const x = ore.x + glint.x * sprite.displayWidth * (sprite.flipX ? -1 : 1);
        const y = ore.y + glint.y * sprite.displayHeight;
        const size = (0.018 + shine * 0.045) * sprite.displayWidth;
        g.fillStyle(glint.color, 0.15 + shine * 0.22).fillCircle(x, y, size);
        g.fillStyle(0xf8fafc, 0.15 + shine * 0.78);
        g.fillEllipse(x, y, size * 1.8, 1.4);
        g.fillEllipse(x, y, 1.4, size * 2.15);
      }
    }
  }

  private updateMiningInteraction() {
    let nearest: OreNode | undefined;
    let nearestDistance = Number.POSITIVE_INFINITY;
    if (ORE_LAYOUT[this.zoneIndex]) {
      this.ensureOreNodes();
      for (const ore of this.zoneOres()) {
        if (ore.remaining <= 0) continue;
        const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, ore.x, ore.y);
        if (distance <= 92 && distance < nearestDistance) {
          nearest = ore;
          nearestDistance = distance;
        }
      }
    }
    let grass: GrassState | undefined;
    for (const spot of this.zoneGrasses()) {
      if (spot.state.remaining <= 0) continue;
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, spot.x, spot.y);
      if (distance <= 92 && distance < nearestDistance) {
        grass = spot.state;
        nearestDistance = distance;
      }
    }
    // 광석바위와 풀 중 더 가까운 쪽 하나만 버튼에 보여 줍니다.
    this.nearbyGrass = grass;
    this.nearbyOre = grass ? undefined : nearest;
    const visible = Boolean(this.nearbyGrass || this.nearbyOre);
    this.mineBtnBg.setVisible(visible).setFillStyle(grass ? 0x15803d : 0xb45309, 0.96);
    this.mineBtnText.setVisible(visible);
    if (grass) this.mineBtnText.setText(`🌿 수확 (E) ${grass.remaining}/${GRASS_HARVESTS}`);
    else if (nearest) this.mineBtnText.setText(`⛏️ 광질 (E) ${nearest.remaining}/5`);
  }

  private harvestNearbyGrass() {
    const grass = this.nearbyGrass;
    const spot = this.zoneGrasses().find(item => item.state === grass);
    const crop = grass ? harvestGrass(grass) : null;
    if (!grass || !spot || !crop) {
      this.audio.playDenied();
      return;
    }
    this.cropInventory[crop] += 1;
    this.audio.playCollect();
    this.showHarvestedCrop(spot.x, spot.y, crop);
    this.showNotice(grass.remaining > 0
      ? `🌿 ${crop} 획득! 수상한 풀 남은 수확 ${grass.remaining}/${GRASS_HARVESTS}`
      : `🌿 ${crop} 획득! 수상한 풀이 시들었어요. ${GRASS_REGROW_SECONDS}초 뒤 다시 자라요.`);
    this.placeSuspiciousGrass(this.scale.width, this.scale.height);
    this.updateMiningInteraction();
    this.updateHud();
  }

  private showHarvestedCrop(x: number, y: number, name: CropName) {
    const icon = CROPS.find(crop => crop.name === name)?.icon;
    const item = icon && this.textures.exists(icon)
      ? this.add.image(x, y - 8, icon).setDisplaySize(48, 48).setDepth(20)
      : this.add.circle(x, y - 8, 14, 0x84cc16).setDepth(20);
    const label = this.add.text(x, y - 40, name, {
      fontSize: '14px', color: '#ffffff', fontStyle: 'bold',
      backgroundColor: 'rgba(2, 6, 23, 0.8)', padding: { x: 6, y: 3 },
    }).setOrigin(0.5).setDepth(21);
    this.tweens.add({
      targets: [item, label], y: '-=55', alpha: 0, duration: 950, ease: 'Cubic.Out',
      onComplete: () => { item.destroy(); label.destroy(); },
    });
  }

  private tryMineNearbyOre() {
    if (this.nearbyGrass) {
      this.harvestNearbyGrass();
      return;
    }
    if (!ORE_LAYOUT[this.zoneIndex] || !this.nearbyOre || this.nearbyOre.remaining <= 0) {
      this.audio.playDenied();
      this.showNotice('광석바위나 수상한 풀 가까이 다가가세요!');
      return;
    }
    const mined = this.rollMineral();
    this.nearbyOre.remaining -= 1;
    if (this.nearbyOre.remaining <= 0) this.nearbyOre.respawnRemaining = ORE_RESPAWN_SECONDS;
    this.mineralInventory[mined.name] += 1;
    this.audio.playCollect();
    if (mined.rare) this.audio.playLevelUp();
    this.showMinedMineral(this.nearbyOre, mined.name, mined.color);
    const remaining = this.nearbyOre.remaining;
    this.showNotice(
      `${mined.rare ? '🌟 희귀 광물! ' : '⛏️ '}${mined.name} 획득! (확률 ${mined.chance}%)\n광석바위 남은 광질 ${remaining}/${ORE_MINES_PER_NODE}`
    );
    this.drawZoneBackdrop();
    this.updateMiningInteraction();
    this.updateHud();
  }

  /** 빙하수 골짜기에 가 봤다면 희귀 광물 5종이 각각 4% 확률로 먼저 나옵니다. 나머지는 기본 표를 따릅니다. */
  private rollMineral(): { name: MineralType; color: number; chance: number; rare: boolean } {
    if (this.maxLevelExpanded) {
      const rareRoll = Math.random();
      const index = Math.floor(rareRoll / RARE_MINERAL_CHANCE);
      if (index < RARE_MINERALS.length) {
        const name = RARE_MINERALS[index];
        return { name, color: RARE_MINERAL_COLORS[name], chance: RARE_MINERAL_CHANCE * 100, rare: true };
      }
    }
    const roll = Math.random();
    const mineral = MINERAL_TABLE.find((entry) => roll < entry.limit) ?? MINERAL_TABLE[MINERAL_TABLE.length - 1];
    return { ...mineral, rare: false };
  }

  private updateOreRespawns(dt: number) {
    const hereGrass = new Set(this.zoneGrasses().map(item => item.state));
    let regrown = false;
    for (const grass of this.grassStates) if (tickGrass(grass, dt) && hereGrass.has(grass)) regrown = true;
    if (regrown) {
      this.placeSuspiciousGrass(this.scale.width, this.scale.height);
      this.updateMiningInteraction();
      this.showNotice(`🌿 수상한 풀이 다시 자라 ${GRASS_HARVESTS}번 수확할 수 있어요!`);
    }
    let regenerated = false;
    const here = new Set(this.zoneOres());
    for (const ore of this.oreNodes) {
      if (ore.remaining > 0 || ore.respawnRemaining <= 0) continue;
      ore.respawnRemaining = Math.max(0, ore.respawnRemaining - dt);
      if (ore.respawnRemaining <= 0) {
        ore.remaining = ORE_MINES_PER_NODE;
        if (here.has(ore)) regenerated = true;
      }
    }
    if (!regenerated) return;
    {
      this.drawZoneBackdrop();
      this.updateMiningInteraction();
      this.showNotice('✨ 광석바위가 다시 생성되어 5번 채굴할 수 있습니다!');
    }
  }

  private showMinedMineral(ore: OreNode, name: MineralType, color: number) {
    const icon = MINERAL_ICONS[name];
    const gem: Phaser.GameObjects.Image | Phaser.GameObjects.Polygon = icon && this.textures.exists(icon)
      ? this.add.image(ore.x, ore.y - 8, icon).setDisplaySize(46, 46).setDepth(20)
      : this.add.polygon(ore.x, ore.y - 8, [0, -16, 14, -5, 10, 14, 0, 20, -10, 14, -14, -5], color, 1)
        .setStrokeStyle(3, 0xffffff, 0.9).setDepth(20);
    const label = this.add
      .text(ore.x, ore.y - 38, name, {
        fontSize: '14px',
        color: '#ffffff',
        fontStyle: 'bold',
        backgroundColor: 'rgba(2, 6, 23, 0.8)',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(21);
    this.tweens.add({
      targets: [gem, label],
      y: '-=55',
      alpha: 0,
      duration: 950,
      ease: 'Cubic.Out',
      onComplete: () => {
        gem.destroy();
        label.destroy();
      },
    });
  }

  private showNotice(msg: string) {
    this.noticeText.setText(msg);
    this.noticeText.setVisible(true);
    this.noticeTimer = 2.2;
  }

  private formatFishLabel(fish: { spec: FishSpec; hp: number; stunned: boolean; aggro: boolean; status?: FishStatus }): string {
    if (fish.stunned) {
      return `💫 ${fish.spec.name} (F 수집)`;
    }
    const effects = `${fish.status?.burnRemaining ? '🔥' : ''}${fish.status?.slowRemaining ? '❄️' : ''}${fish.status?.paralyzeRemaining ? '⚡' : ''}`;
    const prefix = effects + (fish.aggro ? '⚔️ ' : '');
    return `${prefix}${fish.spec.name} ❤️${fish.hp}/${fish.spec.hp}`;
  }

  private getPoolForCurrentZone(): FishSpec[] {
    if (this.zoneIndex === 0) return SHALLOW_FISH;
    if (this.zoneIndex === 1) return MID_FISH;
    if (this.zoneIndex === 2) return DEEP_FISH;
    if (this.zoneIndex === GLACIAL_ZONE_INDEX) return GLACIAL_FISH;
    if (this.zoneIndex === UNDERWORLD_2F_ZONE_INDEX) return UNDERWORLD_2F_FISH;
    if (this.zoneIndex === SHIPWRECK_ZONE_INDEX) return SHIPWRECK_FISH;
    return [];
  }

  private spawnFishWave(count: number) {
    if (this.zoneIndex === DRAGON_ZONE_INDEX) return;
    for (let i = 0; i < count; i++) {
      this.spawnOneFish(true);
    }
  }

  private spawnOneFish(initial = false, preferred?: FishSpec) {
    const { width, height } = this.scale;
    if (this.zoneIndex === DRAGON_ZONE_INDEX) return;

    if (this.fishList.length >= this.maxFishPerZone) {
      if (this.zoneIndex === SHIPWRECK_ZONE_INDEX) return;
      const oldest = this.fishList.shift();
      if (oldest) {
        oldest.sprite.destroy();
        oldest.label.destroy();
      }
    }

    const pool = this.getPoolForCurrentZone();
    const existingKeys = new Set(this.fishList.map((f) => f.spec.key));
    const available = pool.filter((s) => !s.unique || !existingKeys.has(s.key));
    if (available.length === 0) return;

    const missing = this.zoneIndex === SHIPWRECK_ZONE_INDEX ? available.filter(s => !existingKeys.has(s.key)) : [];
    const spec = preferred ?? Phaser.Utils.Array.GetRandom(missing.length ? missing : available);
    const fromLeft = Math.random() < 0.5;
    const startX = initial
      ? Phaser.Math.Between(50, Math.max(100, width - 50))
      : fromLeft
        ? -45
        : width + 45;
    const startY = this.zoneIndex === SHIPWRECK_ZONE_INDEX
      ? height * Phaser.Math.FloatBetween(0.24, 0.78)
      : Phaser.Math.Between(100, Math.max(160, height - 150));

    let sprite: Phaser.GameObjects.Image | Phaser.GameObjects.Ellipse;
    if (this.textures.exists(spec.key)) {
      const img = this.add.image(startX, startY, spec.key);
      img.setScale(spec.scale);
      this.setFishFacing(img, spec, fromLeft);
      sprite = img;
    } else {
      sprite = this.add.ellipse(startX, startY, 56, 26, 0xfb923c);
    }
    sprite.setDepth(5);

    const label = this.add
      .text(startX, startY - 30, this.formatFishLabel({ spec, hp: spec.hp, stunned: false, aggro: false }), {
        fontSize: '11px',
        color: '#e0f2fe',
        backgroundColor: 'rgba(2, 12, 23, 0.6)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(6);

    const vx = (fromLeft ? 1 : -1) * spec.speed;
    this.fishList.push({
      sprite,
      label,
      spec,
      hp: spec.hp,
      vx,
      stunned: false,
      stunTimer: 0,
      aggro: false,
      baseY: startY,
      phase: Math.random() * Math.PI * 2,
      status: newFishStatus(),
    });
  }

  private fishArtworkFacesLeft(spec: FishSpec) {
    return Boolean(spec.facesLeft) || spec.key === 'red_seabream' || spec.key === 'rock_bream';
  }

  private setFishFacing(sprite: Phaser.GameObjects.Image | Phaser.GameObjects.Ellipse, spec: FishSpec, movingRight: boolean) {
    if (!('setFlipX' in sprite)) return;
    sprite.setFlipX(this.fishArtworkFacesLeft(spec) ? movingRight : !movingRight);
  }

  /** 공격 1회 피해: 기본 피해 × 강화 배율 × 잠수함 공격 배율 */
  private shipDamage(scale = 1) {
    return this.bulletDamage * this.attackMultiplier * shipAttack(this.fleet.equipped) * scale;
  }

  private fireBullet() {
    if (this.helicoprion.holdingPlayer || this.megalodon.holdingPlayer) return;
    const ship = this.fleet.equipped;
    // 브레스·화염방사·차지·대시는 발사 버튼을 누르고 떼는 동작으로 update에서 처리합니다.
    if (holdWeapon(ship) || ship === 'mega_voltage' || ship === 'sword_crusher') { this.releaseAimAfterShot(); return; }
    if (this.shootCooldown > 0) return;
    this.shootCooldown = 0.22 / this.rapidFireMultiplier;
    this.enqueuePilotShot(this.player, this.aimDirection, weaponForShip(ship), this.aiming, this.shipDamage(), this.bulletSpeedMultiplier);
    this.releaseAimAfterShot();
  }

  private enqueuePilotShot(origin: { x: number; y: number }, aim: { x: number; y: number },
    weapon: WeaponKind, precisionShot: boolean, damage: number, bulletSpeed: number) {
    this.audio.playShoot();
    const x = origin.x + aim.x * 30;
    const y = origin.y + aim.y * 30;
    const angle = Math.atan2(aim.y, aim.x);
    let gfx: Phaser.GameObjects.Shape;
    if (weapon === 'ice') gfx = this.add.triangle(x, y, 0, 0, 28, 6, 0, 12, 0x7dd3fc).setStrokeStyle(2, 0xe0f2fe).setRotation(angle);
    else if (weapon === 'blade') gfx = this.add.triangle(x, y, 0, 0, 44, 5, 0, 10, 0xf0f9ff).setStrokeStyle(2, 0x38bdf8).setRotation(angle);
    else if (weapon === 'laser') gfx = this.add.rectangle(x, y, 32, 5, 0xfde047).setStrokeStyle(1, 0xffffff).setRotation(angle);
    else if (weapon === 'greenLaser') gfx = this.add.rectangle(x, y, 38, 6, 0x4ade80).setStrokeStyle(1.5, 0xdcfce7).setRotation(angle);
    else gfx = this.add.circle(x, y, weapon === 'fire' ? 9 : weapon === 'rainbow' ? 8 : precisionShot ? 8 : 6,
      weapon === 'fire' ? 0xf97316 : weapon === 'rainbow' ? 0xf472b6 : precisionShot ? 0xfde047 : 0x38bdf8)
      .setStrokeStyle(2, weapon === 'fire' ? 0xfde047 : 0xffffff);
    gfx.setDepth(8);
    const fast = weapon === 'laser' || weapon === 'greenLaser' ? 1150 : weapon === 'blade' ? 900 : 520;
    const speed = (precisionShot ? 1450 : fast) * bulletSpeed;
    this.bullets.push({ gfx, weapon, damage,
      vx: aim.x * speed, vy: aim.y * speed,
      life: precisionShot ? 2 : 1.5, piercing: precisionShot || weapon === 'laser' || weapon === 'greenLaser' || weapon === 'blade',
      hitFish: new Set<FishEntity>(), rainbow: weapon === 'rainbow' });
  }

  private damageFish(fish: FishEntity, amount: number) {
    if (fish.stunned) return;
    fish.hp = Math.max(0, fish.hp - amount);
    if (fish.hp <= 0) {
      fish.stunned = true; fish.aggro = false; fish.stunTimer = 8;
      fish.status = newFishStatus();
      this.audio.playStun(); fish.sprite.setAngle(180);
    } else {
      if (fish.spec.aggressive) fish.aggro = true;
      this.audio.playHit();
    }
    this.refreshFishStatus(fish);
  }

  private refreshFishStatus(fish: FishEntity) {
    if ('setTint' in fish.sprite) {
      if (fish.stunned) fish.sprite.setTint(0x94a3b8);
      else if (fish.status.paralyzeRemaining > 0) fish.sprite.setTint(0xfef08a);
      else if (fish.status.slowRemaining > 0) fish.sprite.setTint(0x7dd3fc);
      else if (fish.status.burnRemaining > 0) fish.sprite.setTint(0xfb923c);
      else fish.sprite.clearTint();
    }
    fish.label.setText(this.formatFishLabel(fish));
  }

  private shockRadius() {
    return this.fleet.equipped === 'mega_voltage' ? COMBAT.megaShockRadius : COMBAT.shockRadius;
  }

  private nearbyShockTargets() {
    return this.fishList.filter(fish => !fish.stunned && Math.hypot(fish.sprite.x - this.player.x, fish.sprite.y - this.player.y) <= this.shockRadius());
  }

  private updateShockButton() {
    if (!this.shockBtnBg) return;
    const visible = this.fleet.equipped === 'electric' || this.fleet.equipped === 'mega_voltage';
    const ready = visible && this.shockCooldown <= 0 && this.nearbyShockTargets().length > 0;
    this.shockBtnBg.setVisible(visible).setFillStyle(ready ? 0xa16207 : 0x334155, ready ? 1 : 0.65);
    this.shockBtnText.setVisible(visible).setText(this.shockCooldown > 0
      ? `⚡ B\n${Math.ceil(this.shockCooldown)}초` : ready ? '⚡ B\n전기일격' : '⚡ B\n대상 없음');
  }

  private tryElectricShock() {
    if (this.fleet.equipped !== 'electric' && this.fleet.equipped !== 'mega_voltage') return;
    if (this.shockCooldown > 0) { this.showNotice(`전기일격 재사용까지 ${Math.ceil(this.shockCooldown)}초`); return; }
    const targets = this.nearbyShockTargets();
    if (!targets.length) { this.showNotice('전기일격 범위에 물고기가 없어요.'); return; }
    this.shockCooldown = COMBAT.shockCooldown;
    this.shockFishNear(this.player, this.shockRadius(), targets);
    this.showNotice(`⚡ 물고기 ${targets.length}마리 5초 마비!`);
    this.updateShockButton();
  }

  private shockFishNear(origin: { x: number; y: number }, radius: number, targets = this.fishList.filter(
    fish => !fish.stunned && Math.hypot(fish.sprite.x - origin.x, fish.sprite.y - origin.y) <= radius,
  )) {
    if (!targets.length) return false;
    for (const fish of targets) { fish.status.paralyzeRemaining = COMBAT.shockSeconds; this.refreshFishStatus(fish); }
    const flash = this.add.circle(origin.x, origin.y, radius, 0xfde047, 0.16)
      .setStrokeStyle(4, 0xfef08a).setDepth(12);
    this.tweens.add({ targets: flash, alpha: 0, duration: 450, onComplete: () => flash.destroy() });
    this.audio.playHit();
    return true;
  }

  /** 선분이 닿은 보스(지하세계 수룡·헬리코프리온·열수분출공 수룡)에게 피해. 지하세계 수룡 머리는 2배입니다. */
  private damageBossesOnSegment(ax: number, ay: number, bx: number, by: number, radius: number, damage: number): boolean {
    const hitboxes = this.getDragonHitboxes();
    if (this.zoneIndex === DRAGON_ZONE_INDEX && hitboxes && this.dragonSprite?.visible && (this.dragonState === 'awake' || this.dragonState === 'sleeping')) {
      if (distanceToSegment(hitboxes.head.x, hitboxes.head.y, ax, ay, bx, by) <= hitboxes.head.radius + radius) {
        this.damageDragon(damage * 2, true, hitboxes.head.x, hitboxes.head.y);
        return true;
      }
      const body = Phaser.Geom.Rectangle.Clone(hitboxes.body);
      Phaser.Geom.Rectangle.Inflate(body, radius, radius);
      if (segmentHitsRect(ax, ay, bx, by, body)) { this.damageDragon(damage); return true; }
      return false;
    }
    if (this.zoneIndex === NEST_ZONE_INDEX) return this.helicoprion.hitSegment(ax, ay, bx, by, radius, damage);
    if (this.zoneIndex === ABYSS_ZONE_INDEX) return this.abyssDragon.hitSegment(ax, ay, bx, by, radius, damage);
    if (this.zoneIndex === MX3_ZONE_INDEX) return this.mechadion.hitSegment(ax, ay, bx, by, radius, damage) ||
      this.mx3Boss.hitSegment(ax, ay, bx, by, radius, damage);
    if (this.zoneIndex === BASE_ENTRANCE_ZONE) return this.baseEntrance.hitSegment(ax, ay, bx, by, radius, damage);
    if (this.zoneIndex === WAREHOUSE_ZONE) return this.gelaton.hitSegment(ax, ay, bx, by, radius, damage);
    if (this.zoneIndex === DEATH_VALLEY_ZONE) return this.megalodon.hitSegment(ax, ay, bx, by, radius, damage);
    return false;
  }

  /** 특별 잠수함 발사 버튼: 브레스·화염방사(누르는 동안), 볼티지 차지(뗄 때), 소드 크러셔 대시·가속 */
  private updateShipWeapons(dt: number, rawDt: number) {
    const ship = this.fleet.equipped;
    const fireDown = this.shootHolding || !!this.keySpace?.isDown || this.gamepad.fireDown;
    const justPressed = fireDown && !this.fireWasDown;
    const justReleased = !fireDown && this.fireWasDown;
    const heldBefore = this.fireHeld;
    this.fireHeld = fireDown ? this.fireHeld + rawDt : 0;
    this.fireWasDown = fireDown;
    this.dashCooldown = Math.max(0, this.dashCooldown - rawDt);
    this.breathGraphics.clear();
    if (this.helicoprion.holdingPlayer || this.megalodon.holdingPlayer) return;
    this.breathDamageTimer = Math.max(0, this.breathDamageTimer - dt);

    if (ship === 'rainbow') {
      this.rainbowRegenTimer -= rawDt;
      if (this.rainbowRegenTimer <= 0) {
        this.rainbowRegenTimer = COMBAT.rainbowRegenSeconds;
        if (this.playerHp < this.maxHp) {
          const healed = Math.min(COMBAT.rainbowRegenAmount, this.maxHp - this.playerHp);
          this.playerHp += healed;
          this.showNotice(`🌈 무지개빛 회복 +${healed} HP`);
          this.audio.playCollect();
        }
      }
    }

    const hold = holdWeapon(ship);
    if (hold && fireDown) this.updateHoldWeapon(hold);
    if (ship === 'mega_voltage') {
      if (fireDown) this.drawVoltCharge(this.fireHeld);
      if (justReleased) this.fireVolt(voltChargeLevel(heldBefore));
    }
    if (this.voltCannon) this.updateVoltCannon(rawDt);
    if (ship === 'sword_crusher') {
      if (justPressed) this.trySawDash();
      this.speed = 250 * getSubmarine(ship).speed * (fireDown ? sawBoost(this.fireHeld) : 1);
    }
  }

  private updateHoldWeapon(kind: 'breath' | 'hyper' | 'flame') {
    this.releaseAimAfterShot();
    const canDamage = this.breathDamageTimer <= 0;
    if (canDamage) this.breathDamageTimer = COMBAT.breathInterval / this.rapidFireMultiplier;
    this.drawAndHitHoldWeapon(kind, this.player, this.aimDirection, this.shipDamage(), canDamage);
  }

  private drawAndHitHoldWeapon(kind: 'breath' | 'hyper' | 'flame', origin: { x: number; y: number },
    aim: { x: number; y: number }, damage: number, canDamage: boolean) {
    const { width, height } = this.scale;
    const dx = aim.x;
    const dy = aim.y;
    const ax = origin.x + dx * 28;
    const ay = origin.y + dy * 28;
    const length = kind === 'breath' ? COMBAT.breathLength : kind === 'hyper' ? Math.hypot(width, height) * 1.2 : COMBAT.flameLength;
    const radius = kind === 'breath' ? COMBAT.breathRadius : kind === 'hyper' ? COMBAT.hyperRadius : COMBAT.flameRadius;
    const bx = ax + dx * length;
    const by = ay + dy * length;
    const g = this.breathGraphics;
    if (kind === 'breath') {
      g.lineStyle(radius * 2, 0x0284c7, 0.3).lineBetween(ax, ay, bx, by);
      g.lineStyle(22, 0x38bdf8, 0.75).lineBetween(ax, ay, bx, by);
      g.lineStyle(7, 0xe0f2fe, 0.95).lineBetween(ax, ay, bx, by);
    } else if (kind === 'hyper') {
      const pulse = 1 + Math.sin(this.gameClock * 30) * 0.12;
      g.lineStyle(radius * 2.4 * pulse, 0xf97316, 0.25).lineBetween(ax, ay, bx, by);
      g.lineStyle(radius * 1.6, 0x14b8a6, 0.55).lineBetween(ax, ay, bx, by);
      g.lineStyle(radius * 0.8, 0x5eead4, 0.85).lineBetween(ax, ay, bx, by);
      g.lineStyle(8, 0xfef3c7, 1).lineBetween(ax, ay, bx, by);
    } else {
      // 화염방사: 앞으로 갈수록 넓어지는 불꽃 원뿔
      const px = -dy;
      const py = dx;
      for (const [color, alpha, spread] of [[0xdc2626, 0.35, 1.6], [0xf97316, 0.6, 1.15], [0xfde047, 0.85, 0.55]] as const) {
        const w = radius * spread * (0.9 + Math.random() * 0.2);
        g.fillStyle(color, alpha).fillTriangle(ax + px * 6, ay + py * 6, bx + px * w, by + py * w, bx - px * w, by - py * w);
        g.fillTriangle(ax - px * 6, ay - py * 6, bx + px * w, by + py * w, ax + px * 6, ay + py * 6);
      }
      for (let i = 0; i < 3; i++) {
        const t = Math.random();
        g.fillStyle(0xfde047, 0.9).fillCircle(ax + dx * length * t + px * (Math.random() - 0.5) * radius * t * 2,
          ay + dy * length * t + py * (Math.random() - 0.5) * radius * t * 2, 3 + Math.random() * 4);
      }
    }
    if (!canDamage) return;
    this.audio.playShoot();
    for (const fish of this.fishList) {
      if (fish.stunned || distanceToSegment(fish.sprite.x, fish.sprite.y, ax, ay, bx, by) > radius + 20) continue;
      this.damageFish(fish, damage);
      if (kind === 'flame' && !fish.stunned) { applyWeaponStatus(fish.status, 'flame'); this.refreshFishStatus(fish); }
    }
    this.damageBossesOnSegment(ax, ay, bx, by, radius, damage);
  }

  private drawVoltCharge(held: number) {
    this.releaseAimAfterShot();
    const level = voltChargeLevel(held);
    const color = level === 3 ? 0x60a5fa : level === 2 ? 0x38bdf8 : 0xfde047;
    const radius = 24 + Math.min(held, COMBAT.voltLevel3) * 18;
    const g = this.breathGraphics;
    g.lineStyle(3, color, 0.9).strokeCircle(this.player.x, this.player.y, radius);
    g.lineStyle(2, 0xfef9c3, 0.6).strokeCircle(this.player.x, this.player.y, radius * (0.6 + Math.sin(this.gameClock * 20) * 0.1));
    for (let i = 0; i < level * 2; i++) {
      const a = Math.random() * Math.PI * 2;
      g.lineStyle(2, 0xfef08a, 0.9).lineBetween(this.player.x + Math.cos(a) * radius * 0.5, this.player.y + Math.sin(a) * radius * 0.5,
        this.player.x + Math.cos(a + 0.3) * radius, this.player.y + Math.sin(a + 0.3) * radius);
    }
    // 차지 단계는 발사 버튼 글자로 보여 줍니다.
    this.shootBtnText?.setText(`⚡\n${level}단계`);
  }

  /** 메가 볼티지 차지 공격: 1단계 전기총알, 2단계 고리 전기총알(주변 피해), 3단계 볼티지 캐논(2초) */
  private fireVolt(level: 1 | 2 | 3) {
    this.shootBtnText?.setText('⚡\n차지');
    if (level === 3) {
      this.voltCannon = { remaining: COMBAT.voltCannonSeconds, tick: 0 };
      this.audio.playCharge();
      this.showNotice('⚡ 볼티지 캐논 발사!');
      return;
    }
    this.enqueueVoltShot(this.player, this.aimDirection, level, this.shipDamage(), this.bulletSpeedMultiplier);
  }

  private enqueueVoltShot(origin: { x: number; y: number }, aim: { x: number; y: number },
    level: 1 | 2, damage: number, bulletSpeed: number) {
    this.audio.playShoot();
    const x = origin.x + aim.x * 30;
    const y = origin.y + aim.y * 30;
    const gfx = level === 2
      ? this.add.circle(x, y, 13, 0xfde047).setStrokeStyle(5, 0x38bdf8)
      : this.add.circle(x, y, 7, 0xfde047).setStrokeStyle(2, 0xfef9c3);
    gfx.setDepth(8);
    const speed = (level === 2 ? 620 : 700) * bulletSpeed;
    this.bullets.push({ gfx, weapon: 'volt', damage: damage * (level === 2 ? 2 : 1),
      vx: aim.x * speed, vy: aim.y * speed, life: 1.6, piercing: false,
      hitFish: new Set<FishEntity>(), splash: level === 2 ? COMBAT.voltRingRadius : undefined });
  }

  private updateVoltCannon(rawDt: number) {
    const cannon = this.voltCannon;
    if (!cannon) return;
    cannon.remaining -= rawDt;
    cannon.tick -= rawDt;
    const canDamage = cannon.tick <= 0;
    if (canDamage) cannon.tick = 0.1;
    this.drawAndHitVoltCannon(this.player, this.aimDirection, this.shipDamage(2), canDamage);
    if (cannon.remaining <= 0) this.voltCannon = undefined;
  }

  private drawAndHitVoltCannon(origin: { x: number; y: number }, aim: { x: number; y: number },
    damage: number, canDamage: boolean) {
    const { width, height } = this.scale;
    const ax = origin.x + aim.x * 30;
    const ay = origin.y + aim.y * 30;
    const length = Math.hypot(width, height) * 1.2;
    const bx = ax + aim.x * length;
    const by = ay + aim.y * length;
    const r = COMBAT.voltCannonRadius * (1 + Math.sin(this.gameClock * 40) * 0.08);
    const g = this.breathGraphics;
    g.lineStyle(r * 2.2, 0x1d4ed8, 0.3).lineBetween(ax, ay, bx, by);
    g.lineStyle(r * 1.4, 0x38bdf8, 0.6).lineBetween(ax, ay, bx, by);
    g.lineStyle(r * 0.6, 0xfde047, 0.9).lineBetween(ax, ay, bx, by);
    g.lineStyle(4, 0xffffff, 1).lineBetween(ax, ay, bx, by);
    if (canDamage) {
      for (const fish of this.fishList) {
        if (!fish.stunned && distanceToSegment(fish.sprite.x, fish.sprite.y, ax, ay, bx, by) <= COMBAT.voltCannonRadius + 20) this.damageFish(fish, damage);
      }
      this.damageBossesOnSegment(ax, ay, bx, by, COMBAT.voltCannonRadius, damage);
    }
  }

  private voltSplash(x: number, y: number, radius: number, damage: number, except?: FishEntity) {
    const ring = this.add.circle(x, y, 12, 0x38bdf8, 0.25).setStrokeStyle(4, 0x7dd3fc).setDepth(9);
    this.tweens.add({ targets: ring, radius, alpha: 0, duration: 320, onComplete: () => ring.destroy() });
    for (const fish of this.fishList) {
      if (fish === except || fish.stunned) continue;
      if (Math.hypot(fish.sprite.x - x, fish.sprite.y - y) <= radius) this.damageFish(fish, damage);
    }
  }

  /** 소드 크러셔 대시: 순간이동처럼 빠르게 앞으로 돌진하며 경로의 물고기·보스를 전기톱으로 벱니다. */
  private trySawDash() {
    if (this.dashCooldown > 0 || this.playerParalysis > 0) return;
    this.dashCooldown = COMBAT.dashCooldown;
    this.releaseAimAfterShot();
    const { width, height } = this.scale;
    const dx = this.aimDirection.x;
    const dy = this.aimDirection.y;
    const sx = this.player.x;
    const sy = this.player.y;
    let ex = sx;
    let ey = sy;
    const steps = GLACIAL_PASSAGE_WALLS[this.zoneIndex] ? Math.ceil(COMBAT.dashDistance / 6) : 12;
    for (let i = 1; i <= steps; i++) {
      const nx = Phaser.Math.Clamp(sx + dx * COMBAT.dashDistance * (i / steps), 24, width - 24);
      const ny = Phaser.Math.Clamp(sy + dy * COMBAT.dashDistance * (i / steps), 24, height - 20);
      if (this.isBlockedForPlayer(nx, ny)) break;
      ex = nx;
      ey = ny;
    }
    this.player.setPosition(ex, ey);
    if (Math.abs(dx) > 0.08) { this.facing = dx < 0 ? -1 : 1; this.player.scaleX = this.facing; }
    this.audio.playSaw();
    const trail = this.add.graphics().setDepth(9);
    trail.lineStyle(26, 0x5eead4, 0.25).lineBetween(sx, sy, ex, ey);
    trail.lineStyle(8, 0xf0fdfa, 0.8).lineBetween(sx, sy, ex, ey);
    this.tweens.add({ targets: trail, alpha: 0, duration: 260, onComplete: () => trail.destroy() });
    const damage = this.shipDamage();
    const fx = ex + dx * 30;
    const fy = ey + dy * 30;
    for (const fish of this.fishList) {
      if (fish.stunned || distanceToSegment(fish.sprite.x, fish.sprite.y, sx, sy, fx, fy) > 42) continue;
      this.damageFish(fish, damage);
      this.sawHitTimes.set(fish, this.gameClock);
    }
    if (this.damageBossesOnSegment(sx, sy, fx, fy, 18, damage)) this.sawHitTimes.set(this, this.gameClock);
  }

  /** 소드 크러셔가 가속 중일 때 앞쪽 전기톱에 닿은 대상에게 피해(대상마다 0.4초 간격) */
  private updateSawContact(previousX: number, previousY: number) {
    if (this.fleet.equipped !== 'sword_crusher' || this.speed < 250 * 1.3) return;
    const moved = Math.hypot(this.player.x - previousX, this.player.y - previousY);
    if (moved < 0.5) return;
    const fx = this.player.x + this.facing * 34;
    const fy = this.player.y;
    const damage = this.shipDamage();
    const ready = (key: object) => this.gameClock - (this.sawHitTimes.get(key) ?? -99) >= COMBAT.sawCooldown;
    for (const fish of this.fishList) {
      if (fish.stunned || !ready(fish) || Math.hypot(fish.sprite.x - fx, fish.sprite.y - fy) > 36) continue;
      this.sawHitTimes.set(fish, this.gameClock);
      this.damageFish(fish, damage);
      this.audio.playSaw();
    }
    if (ready(this) && this.damageBossesOnSegment(previousX + this.facing * 34, previousY, fx, fy, 18, damage)) {
      this.sawHitTimes.set(this, this.gameClock);
      this.audio.playSaw();
    }
  }

  private isBlockedForPlayer(x: number, y: number) {
    if (hitsGlacialWall(this.zoneIndex, x, y, this.scale.width, this.scale.height)) return true;
    if (this.zoneIndex === ABYSS_ZONE_INDEX && this.abyssDragon.blocksPlayer(x, y)) return true;
    const hitboxes = this.getDragonHitboxes();
    if (this.zoneIndex !== DRAGON_ZONE_INDEX || !hitboxes || this.dragonState === 'respawning' || !this.dragonSprite?.visible) return false;
    const body = Phaser.Geom.Rectangle.Clone(hitboxes.body);
    Phaser.Geom.Rectangle.Inflate(body, 21, 21);
    return Phaser.Geom.Rectangle.Contains(body, x, y) || Math.hypot(x - hitboxes.head.x, y - hitboxes.head.y) <= hitboxes.head.radius + 21;
  }

  private tryCollectNearbyFish(collector: { x: number; y: number } = this.player, guest = false) {
    if ((!guest && this.gelaton.interact()) || this.zoneIndex === WAREHOUSE_ZONE) return;
    if (this.zoneIndex === BASE_ENTRANCE_ZONE) {
      if (!guest) this.baseEntrance.interact();
      return;
    }
    if (this.zoneIndex === MX3_ZONE_INDEX) {
      if (!guest && !this.mechadion.interact()) this.mx3Boss.collect();
      return;
    }
    if (this.bag.length >= this.maxBag) {
      if (guest) return;
      this.audio.playDenied();
      this.showNotice(`가방이 ${this.maxBag}마리로 가득 찼어요! 수조 버튼(T)을 눌러 가방을 비우세요.`);
      return;
    }

    let collected = false;
    for (let i = 0; i < this.fishList.length; i++) {
      const fish = this.fishList[i];
      if (!fish.stunned) continue;
      const dist = Phaser.Math.Distance.Between(collector.x, collector.y, fish.sprite.x, fish.sprite.y);
      if (dist <= 76) {
        const zoneCount = Phaser.Math.Clamp(this.zoneIndex + 1, 1, 3);
        const bagCount = this.dualControllers.length ? Math.min(zoneCount, this.maxBag - this.bag.length) : zoneCount;
        if (this.bag.length + bagCount > this.maxBag) {
          this.audio.playDenied();
          this.showNotice(
            `${ZONES[this.zoneIndex].name} 물고기는 가방에 ${bagCount}마리로 저장돼요. 가방을 먼저 수조(T)에 비워주세요!`
          );
          return;
        }
        for (let count = 0; count < bagCount; count++) {
          this.bag.push(fish.spec.name);
        }
        this.audio.playCollect();
        if (this.bag.length >= this.maxBag) {
          this.showNotice(
            `${fish.spec.name} 수집 (${bagCount}마리 저장)! 가방이 가득 찼으니 수조(T)에 비워 레벨업하세요!`
          );
        } else {
          this.showNotice(`${fish.spec.name} 수집 (${bagCount}마리 저장)! (가방 ${this.bag.length}/${this.maxBag})`);
        }
        fish.sprite.destroy();
        fish.label.destroy();
        this.fishList.splice(i, 1);
        collected = true;
        break;
      }
    }

    if (!collected && !guest) {
      this.audio.playDenied();
      this.showNotice('가까이에 기절한 물고기가 없어요! 총알로 먼저 기절시키세요.');
    }
    this.updateHud();
  }

  private damagePlayer(amount: number, attackerName: string, fromFish = false, ignoreInvuln = false, fixedDamage = false): boolean {
    if (this.playerInvuln > 0 && !ignoreInvuln) return false;
    if (fromFish && this.fleet.equipped === 'sturdy') this.armorRemaining = COMBAT.armorSeconds;
    const defense = effectiveDefense(this.fleet.equipped, this.defenseMultiplier, this.armorRemaining);
    const reducedAmount = fixedDamage ? amount : Math.max(1, Math.ceil(amount / defense));
    this.playerHp = Math.max(0, this.playerHp - reducedAmount);
    // 긴 브레스처럼 연속으로 들어오는 피해는 무적시간을 만들지 않습니다.
    if (!ignoreInvuln) this.playerInvuln = 1.0;
    this.showNotice(`${attackerName}의 공격! (-${reducedAmount} HP)`);

    if (this.playerHp <= 0) {
      this.respawnAfterDeath();
      return true;
    }
    this.audio.playDamage();
    this.updateHud();
    return false;
  }

  private closestGuest(point: { x: number; y: number }) {
    let closest: GuestPilot | undefined;
    let distance = Math.hypot(point.x - this.player.x, point.y - this.player.y);
    this.guests.forEach((pilot, index) => {
      if (!this.inputForPilot(index + 1)) return;
      const meters = Math.hypot(point.x - pilot.body.x, point.y - pilot.body.y);
      if (meters < distance) { closest = pilot; distance = meters; }
    });
    return closest;
  }

  private damageGuest(pilot: GuestPilot, amount: number, fixedDamage = false) {
    if (pilot.invulnerable > 0 && !fixedDamage) return;
    if (pilot.equipped === 'sturdy') pilot.armor = COMBAT.armorSeconds;
    const defense = effectiveDefense(pilot.equipped, pilot.stats.defenseMultiplier, pilot.armor);
    pilot.hp = Math.max(0, pilot.hp - (fixedDamage ? amount : Math.max(1, Math.ceil(amount / defense))));
    pilot.invulnerable = 1;
    this.audio.playDamage();
    if (pilot.hp > 0) return;

    const failed = damageEquippedSubmarine({ ...this.fleet, equipped: pilot.equipped });
    this.fleet = { ...failed, equipped: this.fleet.equipped };
    pilot.equipped = 'basic';
    pilot.hp = this.maxHp;
    const index = this.guests.indexOf(pilot);
    pilot.ship.setTexture(this.pilotTexture('basic', index + 1)).setDisplaySize(62, 37);
    pilot.body.setPosition(this.player.x, this.player.y);
    pilot.invulnerable = 2;
    pilot.cannon = 0;
    pilot.slow = pilot.stun = 0;
    this.showNotice(`${index + 2}P가 일반 잠수함으로 1P 근처에 복귀했어요.`);
  }

  private takeMX3BombHit(origin: { x: number; y: number }) {
    if (this.damagePlayer(MX3.bombDamage, 'M-X 3의 폭탄', false, true, true)) return;
    this.playerInvuln = 1;
    const { width, height } = this.scale;
    let dx = this.player.x - origin.x;
    let dy = this.player.y - origin.y;
    if (Math.hypot(dx, dy) < 1) { dx = 0; dy = -1; }
    const length = Math.hypot(dx, dy);
    this.player.setPosition(
      Phaser.Math.Clamp(this.player.x + 185 * dx / length, 24, width - 24),
      Phaser.Math.Clamp(this.player.y + 185 * dy / length, 34, height - 20),
    );
  }

  private knockbackFrom(body: { x: number; y: number }, origin: { x: number; y: number }) {
    const dx = body.x - origin.x;
    const dy = body.y - origin.y;
    const distance = Math.hypot(dx, dy);
    return distance > 1 ? { x: dx / distance, y: dy / distance } : { x: 0, y: -1 };
  }

  private respawnAfterDeath() {
    this.gelaton.onPlayerDeath();
    this.helicoprionKnockback = undefined;
    const previousSub = this.fleet.equipped;
    this.audio.playDeath();
    this.playerHp = this.maxHp;
    this.bag = [];
    this.dragonLoot = [];
    for (const name of ALL_MINERALS) this.mineralInventory[name] = 0;
    for (const name of CROP_NAMES) this.cropInventory[name] = 0;
    this.cooking = { meals: {} };
    this.fleet = damageEquippedSubmarine(this.fleet);
    this.armorRemaining = 0;
    this.playerParalysis = 0;
    this.snowSlow = 0;
    this.armorGraphics.clear();
    this.resetHeldInput();
    for (const bullet of this.bullets) bullet.gfx.destroy();
    this.bullets = [];
    this.applySubmarine();

    const { width, height } = this.scale;
    this.player.x = width / 2;
    this.changeZone(0, Math.min(120, height / 2), false);

    // 저장 후 새로고침해도 잃은 소재나 파손 전 잠수함이 복구되지 않습니다.
    const data = this.captureSave();
    const saved = !this.dualControllers.length && writeSave(data);
    if (saved) this.savedGame = { data, error: null };
    const repair = previousSub === 'basic' ? '' : `\n${getSubmarine(previousSub).name} 파손 · 일반 잠수함으로 교체 (5분 수리)`;
    const saveNotice = saved || this.dualControllers.length ? '' : '\n자동 저장 실패. 브라우저 저장 설정을 확인해 주세요.';
    this.showNotice(`초심층으로 복귀했어요! HP 회복 · 보유 소재와 가방 속 물고기 전부 잃음${repair}${this.gelaton.following ? '\n삼인방이 함께 돌아왔어요. 티가에게 V / Xbox A로 말을 걸어 난파선으로 복귀하세요.' : ''}${saveNotice}`);
  }

  private changeZone(nextIndex: number, spawnY: number, playSound = true) {
    const previousZoneIndex = this.zoneIndex;
    this.gelaton.leave();
    this.megalodon.leave();
    if (previousZoneIndex === WAREHOUSE_ZONE) this.helicoprionKnockback = undefined;
    if (previousZoneIndex === DRAGON_ZONE_INDEX) this.setDragonZoneVisibility(false);
    if (previousZoneIndex === NEST_ZONE_INDEX) {
      this.helicoprion.leave();
      this.helicoprionKnockback = undefined;
    }
    if (previousZoneIndex === ABYSS_ZONE_INDEX) this.abyssDragon.leave();
    if (previousZoneIndex === MX3_ZONE_INDEX) {
      this.mx3Boss.leave();
      this.mechadion.leave();
    }
    if (previousZoneIndex === BASE_ENTRANCE_ZONE) this.baseEntrance.leave();
    for (const f of this.fishList) {
      f.sprite.destroy();
      f.label.destroy();
    }
    this.fishList = [];
    this.zoneIndex = nextIndex;
    if (this.guests.length) this.teleportGuests = true;
    const combatZones = [BASE_ENTRANCE_ZONE, WAREHOUSE_ZONE, RUINED_PASSAGE_ZONE, DEATH_VALLEY_ZONE];
    if (this.guests.length || combatZones.includes(nextIndex) || combatZones.includes(previousZoneIndex)) {
      for (const bullet of this.bullets) bullet.gfx.destroy();
      this.bullets = [];
    }
    const expandedNow = this.zoneIndex === 4 && !this.maxLevelExpanded;
    if (expandedNow) {
      this.maxLevelExpanded = true;
      this.submarinePanel?.setGlacialVisited(true);
      this.maxLevel = EXPANDED_MAX_LEVEL;
      this.audio.playLevelUp();
    }
    this.audio.setZone(this.zoneIndex);
    if (playSound) {
      this.audio.playZoneChange(nextIndex > previousZoneIndex);
    }
    this.player.y = spawnY;
    this.drawZoneBackdrop();
    this.updateMiningInteraction();
    if (this.zoneIndex === DRAGON_ZONE_INDEX) {
      this.ensureDragonVisual();
    } else if (this.zoneIndex === SHIPWRECK_ZONE_INDEX) {
      this.spawnTimer = 0;
      for (const spec of SHIPWRECK_FISH) this.spawnOneFish(true, spec);
    } else {
      this.spawnFishWave(6);
    }
    this.showNotice(
      `${ZONES[this.zoneIndex].name} (${ZONES[this.zoneIndex].minDepth}m~${ZONES[this.zoneIndex].maxDepth}m) 진입!${
        expandedNow ? '\n⭐ 최대 레벨이 Lv.40으로 확장되었습니다!\n🔓 상점에 새로운 잠수함 7종이 추가되었습니다!' : ''
      }`
    );
    if (this.zoneIndex === NEST_ZONE_INDEX) this.helicoprion.enter();
    if (this.zoneIndex === ABYSS_ZONE_INDEX) this.abyssDragon.enter();
    if (this.zoneIndex === MX3_ZONE_INDEX) {
      this.mx3Boss.enter();
      this.mechadion.enter(mechadionUnlocked(this.baseEntrance.snapshot()));
    }
    if (this.zoneIndex === BASE_ENTRANCE_ZONE) this.baseEntrance.enter();
    if (this.zoneIndex === DEATH_VALLEY_ZONE) this.megalodon.enter();
    if (this.zoneIndex === WAREHOUSE_ZONE) this.gelaton.enter('warehouse');
    else if (this.gelaton.following) this.gelaton.enter('escort');
    this.updateHud();
  }

  private updateHud() {
    const zone = ZONES[this.zoneIndex];
    const ratio = Phaser.Math.Clamp((this.player.y - 30) / Math.max(1, this.scale.height - 60), 0, 1);
    const depth = Math.round(zone.minDepth + ratio * (zone.maxDepth - zone.minDepth));

    const compactHud = this.scale.width < 640;
    this.hudText.setText(compactHud
      ? `🌊 ${zone.name}(${depth}m)\n⭐ Lv.${this.level}/${this.maxLevel}\n❤️ ${this.playerHp}/${this.maxHp}`
      : `🌊 ${zone.name}(${depth}m) | ⭐ Lv.${this.level}/${this.maxLevel} | ❤️ ${this.playerHp}/${this.maxHp}`);
    this.updateShop();
    const lootCounts = new Map<string, number>();
    for (const loot of this.dragonLoot) lootCounts.set(loot, (lootCounts.get(loot) ?? 0) + 1);
    const lootSummary = lootCounts.size > 0
      ? ` | 전리품: ${[...lootCounts].map(([name, count]) => `${name.replace('헬리코프리온의 ', '헬리 ').replace('수룡의 ', '수룡 ')}×${count}`).join(' ')}`
      : '';
    const population = this.zoneIndex === DRAGON_ZONE_INDEX || this.zoneIndex === ABYSS_ZONE_INDEX ? '수룡 전용 구역'
      : this.zoneIndex === NEST_ZONE_INDEX ? '헬리코프리온 전용 구역'
        : this.zoneIndex === MX3_ZONE_INDEX ? 'M-X 3 비밀기지'
        : GLACIAL_PASSAGE_WALLS[this.zoneIndex] ? '빙하 복도 · 물고기 없음' : `물고기: ${this.fishList.length}/${this.maxFishPerZone}`;
    this.bagText.setText(`🎒 가방: ${this.bag.length}/${this.maxBag}마리 | ${population}${lootSummary}`);
    this.updateShockButton();
    const defense = effectiveDefense(this.fleet.equipped, this.defenseMultiplier, this.armorRemaining);
    const armorText = this.fleet.equipped === 'sturdy' && this.armorRemaining > 0 ? ` · 🛡️ ${Math.ceil(this.armorRemaining)}초` : '';
    const rapidText = this.fleet.equipped === 'baby_dragon' ? '브레스 연속 발사' : this.autoFireEnabled ? `난사×${this.rapidFireMultiplier}` : '난사 불가';
    const paralysisText = this.playerParalysis > 0 ? ` · ⚡ 마비 ${Math.ceil(this.playerParalysis)}초`
      : this.snowSlow > 0 ? ` · ❄️ 감속 ${Math.ceil(this.snowSlow)}초` : '';
    const speedText = this.bulletSpeedMultiplier < 1 ? ' · 총알 느림' : '';
    const regenText = this.regenAmount > 0 ? ` · 회복+${this.regenAmount}/${this.regenInterval}초` : '';
    this.statsText.setText(
      `⚔️ 공격×${+(this.attackMultiplier * shipAttack(this.fleet.equipped)).toFixed(2)}  🛡️ 방어×${+defense.toFixed(2)}${armorText}  ⚡ ${rapidText}${speedText}${regenText}${paralysisText}  🎯 조준 버튼 / Z`
    );
    const mineralTotal = Object.values(this.mineralInventory).reduce((sum, count) => sum + count, 0);
    const mineralSummary = (Object.entries(this.mineralInventory) as Array<[MineralType, number]>)
      .filter(([, count]) => count > 0)
      .map(([name, count]) => `${name}×${count}`)
      .join('  ');
    const oreRespawns = this.zoneOres()
      .filter((ore) => ore.remaining <= 0 && ore.respawnRemaining > 0)
      .map((ore) => `${ORE_LAYOUT[this.zoneIndex]?.[ore.id]?.label ?? ''} ${Math.ceil(ore.respawnRemaining)}초`)
      .join(' · ');
    const oreTimerText = oreRespawns ? `\n🪨 광석 재생까지: ${oreRespawns}` : '';
    const cropTotal = Object.values(this.cropInventory).reduce((sum, count) => sum + count, 0);
    const cropSummary = CROP_NAMES.filter(name => this.cropInventory[name] > 0)
      .map(name => `${name}×${this.cropInventory[name]}`).join('  ');
    const grassRegrows = this.zoneGrasses().filter(item => item.state.remaining <= 0)
      .map(item => `${Math.ceil(item.state.regrow)}초`).join(' · ');
    const cropText = (cropTotal > 0 ? `\n🌾 작물: ${cropSummary}` : '') + (grassRegrows ? `\n🌿 풀 재성장까지: ${grassRegrows}` : '');
    const showMinerals = Boolean(ORE_LAYOUT[this.zoneIndex]) || mineralTotal > 0;
    this.mineralText
      .setText(
        `${showMinerals ? (mineralTotal > 0 ? `⛏️ 광물: ${mineralSummary}` : '⛏️ 광물: 아직 채굴한 광물이 없어요') : ''}${oreTimerText}${showMinerals ? cropText : cropText.trimStart()}`
      )
      .setVisible(showMinerals || cropText.length > 0);
    this.bagText.setY(Math.max(132, this.hudText.y + this.hudText.height + 6));
    this.statsText.setY(this.bagText.y + this.bagText.height + 4);
    this.mineralText.setY(this.statsText.y + this.statsText.height + 4);
  }

  update(_time: number, delta: number) {
    const rawDt = delta / 1000;
    const { width, height } = this.scale;
    this.gameClock += rawDt;

    if (this.gamepad.justPressed(PAD.view) && this.menuMode !== 'lobby') {
      this.pauseControls?.pause();
      return;
    }
    if (this.menuMode === 'lobby') { this.updateDualLobby(); return; }
    if (this.menuMode) {
      this.gamepad.cancelMenuPress();
      this.updateGamepadMenu();
      this.updateMenuKeyboard();
      return;
    }

    if (this.gelaton.locksInput) {
      this.gamepad.blockFire();
      this.gamepad.cancelMenuPress();
      const pressed = (key?: Phaser.Input.Keyboard.Key) => key && Phaser.Input.Keyboard.JustDown(key);
      if (this.gelaton.choosing) {
        if (this.gamepad.justPressed(PAD.a) || pressed(this.keyNumbers[0])) this.gelaton.advance(0);
        else if (this.gamepad.justPressed(PAD.b) || pressed(this.keyNumbers[1])) this.gelaton.advance(1);
      } else if (this.gelaton.talking && (this.gamepad.justPressed(PAD.a) || pressed(this.keyF) || pressed(this.keyV) || pressed(this.keyEnter))) {
        this.gelaton.advance();
      }
      this.gelaton.update(rawDt, rawDt, false);
      return;
    }
    if (this.mechadion.locksInput) {
      this.gamepad.blockFire();
      this.gamepad.cancelMenuPress();
      if (this.mechadion.talking && (this.gamepad.justPressed(PAD.a) ||
          (this.keyF && Phaser.Input.Keyboard.JustDown(this.keyF)) ||
          (this.keyEnter && Phaser.Input.Keyboard.JustDown(this.keyEnter)))) this.mechadion.interact();
      this.mechadion.update(rawDt);
      return;
    }
    if (this.gamepad.menuTapped && this.submarinePanel?.show()) return;
    if (this.baseEntrance.talking) {
      this.gamepad.blockFire();
      if (this.gamepad.justPressed(PAD.a) || (this.keyF && Phaser.Input.Keyboard.JustDown(this.keyF)) ||
          (this.keyEnter && Phaser.Input.Keyboard.JustDown(this.keyEnter))) this.baseEntrance.interact();
      return;
    }
    if (this.mx3Boss.talking) {
      this.gamepad.blockFire();
      this.gamepad.cancelMenuPress();
      if (this.mx3Boss.choosing) {
        if (this.gamepad.justPressed(PAD.a) || (this.keyNumbers[0] && Phaser.Input.Keyboard.JustDown(this.keyNumbers[0]))) this.mx3Boss.advance(0);
        else if (this.gamepad.justPressed(PAD.b) || (this.keyNumbers[1] && Phaser.Input.Keyboard.JustDown(this.keyNumbers[1]))) this.mx3Boss.advance(1);
      } else if (this.gamepad.justPressed(PAD.a) || (this.keyF && Phaser.Input.Keyboard.JustDown(this.keyF))) {
        this.mx3Boss.advance();
      }
      return;
    }

    if (!this.helicoprion.holdingPlayer && !this.megalodon.holdingPlayer && this.gamepad.justPressed(PAD.lt) && this.bagAquarium?.show()) return;

    if ((this.helicoprion.holdingPlayer || this.megalodon.holdingPlayer) &&
        (this.gamepad.firePressed || (this.keySpace && Phaser.Input.Keyboard.JustDown(this.keySpace)))) {
      if (this.megalodon.holdingPlayer) this.megalodon.escapePress();
      else this.helicoprion.escapePress();
    }
    if (this.teleportGuests) this.placeGuestsNearHost();
    const heldByBoss = this.helicoprion.holdingPlayer || this.megalodon.holdingPlayer;
    if (!heldByBoss) this.updateAimingInput();
    const dt = rawDt * (this.aiming ? 0.25 : 1);
    this.armorRemaining = Math.max(0, this.armorRemaining - rawDt);
    const moveDt = Math.max(0, rawDt - this.playerParalysis) * (this.aiming ? 0.25 : 1) * (this.snowSlow > 0 ? 0.5 : 1);
    this.snowSlow = Math.max(0, this.snowSlow - rawDt);
    this.playerParalysis = Math.max(0, this.playerParalysis - rawDt);
    this.shockCooldown = Math.max(0, this.shockCooldown - rawDt);
    this.armorGraphics.clear();
    if (this.fleet.equipped === 'sturdy' && this.armorRemaining > 0)
      this.armorGraphics.lineStyle(3, 0xcbd5e1, 0.85).strokeCircle(this.player.x, this.player.y, 36);
    this.updateOreRespawns(rawDt);
    this.updateOreGlints();

    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.fleet.equipped !== 'baby_dragon' && this.autoFireEnabled && this.shootHolding && this.shootCooldown <= 0) {
      this.fireBullet();
    }

    if (this.regenAmount > 0 && this.regenInterval > 0) {
      this.regenTimer -= dt;
      if (this.regenTimer <= 0) {
        this.regenTimer = this.regenInterval;
        if (this.playerHp < this.maxHp) {
          const healed = Math.min(this.regenAmount, this.maxHp - this.playerHp);
          this.playerHp += healed;
          this.showNotice(`💚 자동 회복 +${healed} HP`);
          this.audio.playCollect();
        }
      }
    }

    if (this.playerInvuln > 0) {
      this.playerInvuln -= dt;
      this.player.setAlpha(Math.floor(this.playerInvuln * 12) % 2 === 0 ? 0.45 : 1);
    } else {
      this.player.setAlpha(1);
    }

    if (this.noticeTimer > 0) {
      this.noticeTimer -= dt;
      if (this.noticeTimer <= 0) this.noticeText.setVisible(false);
    }

    this.updateVentBubbles();
    for (const bubble of this.bubbles) {
      bubble.y -= 35 * dt;
      if (bubble.y < -10) {
        bubble.y = height + 10;
        bubble.x = Phaser.Math.Between(16, width - 16);
      }
    }

    // 키보드, 가상 조이스틱, 게임패드 이동
    let vx = 0;
    let vy = 0;
    if (this.cursors) {
      if (this.cursors.left.isDown || this.wasd.left.isDown) vx -= 1;
      if (this.cursors.right.isDown || this.wasd.right.isDown) vx += 1;
      if (this.cursors.up.isDown || this.wasd.up.isDown) vy -= 1;
      if (this.cursors.down.isDown || this.wasd.down.isDown) vy += 1;
    }

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      vx /= len;
      vy /= len;
    } else if (this.joyPointerId !== null) {
      vx = this.joyVec.x;
      vy = this.joyVec.y;
    } else {
      ({ x: vx, y: vy } = this.gamepad.move);
    }

    const aimLength = Math.hypot(vx, vy);
    if (this.gamepad.aim.x || this.gamepad.aim.y) {
      this.aimDirection.x = this.gamepad.aim.x;
      this.aimDirection.y = this.gamepad.aim.y;
    } else if (aimLength > 0.08) {
      this.aimDirection.x = vx / aimLength;
      this.aimDirection.y = vy / aimLength;
    }

    const previousPlayerX = this.player.x;
    const previousPlayerY = this.player.y;
    const knockback = this.helicoprionKnockback;
    if (knockback) {
      const step = Math.min(rawDt, knockback.remaining);
      const before = knockback.remaining / 0.26;
      knockback.remaining -= step;
      const after = knockback.remaining / 0.26;
      const fraction = before ** 2 - after ** 2;
      this.player.x = Phaser.Math.Clamp(this.player.x + knockback.dx * fraction, 30, width - 30);
      this.player.y = Phaser.Math.Clamp(this.player.y + knockback.dy * fraction, 30, height - 24);
      if (knockback.remaining <= 0) this.helicoprionKnockback = undefined;
    } else if (!this.aiming && !heldByBoss) {
      const speed = this.speed * this.mechadion.pilotSpeedMultiplier;
      const dx = vx * speed * moveDt;
      const dy = vy * speed * moveDt;
      const passage = !!GLACIAL_PASSAGE_WALLS[this.zoneIndex];
      const steps = passage ? Math.max(1, Math.ceil(Math.hypot(dx, dy) / 6)) : 1;
      for (let i = 0; i < steps; i++) {
        const x = Phaser.Math.Clamp(this.player.x + dx / steps, 24, width - 24);
        const y = Phaser.Math.Clamp(this.player.y + dy / steps, 24, height - 20);
        if (!passage || !hitsGlacialWall(this.zoneIndex, x, this.player.y, width, height)) this.player.x = x;
        if (!passage || !hitsGlacialWall(this.zoneIndex, this.player.x, y, width, height)) this.player.y = y;
      }
    }
    this.preventPlayerInsideDragon(previousPlayerX, previousPlayerY);
    if (this.zoneIndex === ABYSS_ZONE_INDEX && this.abyssDragon.blocksPlayer(this.player.x, this.player.y)) {
      this.player.setPosition(previousPlayerX, previousPlayerY);
    }
    if (!heldByBoss && !knockback) this.updateSawContact(previousPlayerX, previousPlayerY);
    this.drawAimGuide();
    this.updateMiningInteraction();

    if (vx < -0.08) {
      this.facing = -1;
      this.player.scaleX = -1;
    } else if (vx > 0.08) {
      this.facing = 1;
      this.player.scaleX = 1;
    }

    if (!heldByBoss && this.keySpace) {
      if (this.autoFireEnabled && this.keySpace.isDown && this.shootCooldown <= 0) {
        this.fireBullet();
      } else if (!this.autoFireEnabled && Phaser.Input.Keyboard.JustDown(this.keySpace)) {
        this.fireBullet();
      }
    }
    this.refreshShipwreckPortal();
    if (!heldByBoss && this.keyV && Phaser.Input.Keyboard.JustDown(this.keyV)) {
      if (this.gelaton.interact() || this.mechadion.interact() || this.baseEntrance.interact() || this.useShipwreckPortal()) return;
    }
    if (!heldByBoss) {
      if (this.gamepad.firePressed || (this.gamepad.fireDown && this.autoFireEnabled && this.shootCooldown <= 0)) this.fireBullet();
      if (this.gamepad.justPressed(PAD.rb)) this.tryElectricShock();
      if (this.gamepad.justPressed(PAD.a)) {
        if (this.gelaton.interact()) return;
        if (this.shipwreckPortal.ready && this.useShipwreckPortal()) return;
        this.tryCollectNearbyFish();
        if (this.mx3Boss.talking || this.baseEntrance.talking || this.mechadion.locksInput) return;
      }
      if (this.gamepad.menuLongPressed) this.emptyBagToTank();
      if (this.gamepad.justPressed(PAD.y)) {
        if (this.zoneIndex === WAREHOUSE_ZONE || this.harvestBtnBg.visible) this.tryHarvest();
        else if (this.mineBtnBg.visible) this.tryMineNearbyOre();
      }
    }
    if (!heldByBoss && this.keyB && Phaser.Input.Keyboard.JustDown(this.keyB)) this.tryElectricShock();
    if (this.keyF && Phaser.Input.Keyboard.JustDown(this.keyF)) {
      this.tryCollectNearbyFish();
      if (this.mx3Boss.talking || this.baseEntrance.talking || this.mechadion.locksInput) return;
    }
    if (this.keyT && Phaser.Input.Keyboard.JustDown(this.keyT)) {
      this.emptyBagToTank();
    }
    if (this.keyG && Phaser.Input.Keyboard.JustDown(this.keyG)) {
      this.tryHarvest();
    }
    if (this.keyE && Phaser.Input.Keyboard.JustDown(this.keyE)) {
      this.tryMineNearbyOre();
    }
    if (this.keyM && Phaser.Input.Keyboard.JustDown(this.keyM)) {
      const muted = this.audio.toggleMute();
      this.showNotice(muted ? '🔇 사운드 꺼짐 (M)' : '🔊 사운드 켜짐 (M)');
      if (!muted) this.audio.playCollect();
    }

    if (this.zoneIndex === SHIPWRECK_ZONE_INDEX && this.player.x <= 26 && warehouseUnlocked(this.baseEntrance.snapshot())) {
      this.player.x = width - 66;
      this.changeZone(WAREHOUSE_ZONE, height * 0.58);
      this.saveBossProgress();
      return;
    }
    if (this.zoneIndex === WAREHOUSE_ZONE && this.player.x >= width - 26 && !this.gelaton.exitLocked) {
      this.player.x = 66;
      this.changeZone(SHIPWRECK_ZONE_INDEX, height * 0.58);
      this.saveBossProgress();
      return;
    }

    if (this.zoneIndex === 0 && this.player.x <= 26 && baseEntranceUnlocked(this.mx3Boss.snapshot())) {
      this.player.x = width - 72;
      this.changeZone(BASE_ENTRANCE_ZONE, height * 0.54);
      return;
    }
    if (this.zoneIndex === BASE_ENTRANCE_ZONE && this.player.x >= width - 26 && !this.baseEntrance.exitLocked) {
      this.player.x = 66;
      this.changeZone(0, height * 0.54);
      return;
    }

    if (this.player.x >= width - 26 && (this.zoneIndex === RUINED_PASSAGE_ZONE ||
        this.zoneIndex === DEEP_ZONE && deathValleyUnlocked(this.helicoprion.snapshot()))) {
      this.player.x = 66;
      this.changeZone(this.zoneIndex === DEEP_ZONE ? RUINED_PASSAGE_ZONE : DEATH_VALLEY_ZONE, height * 0.54);
      return;
    }
    if (this.player.x <= 26 && (this.zoneIndex === RUINED_PASSAGE_ZONE ||
        this.zoneIndex === DEATH_VALLEY_ZONE && !this.megalodon.exitLocked)) {
      this.player.x = width - 66;
      this.changeZone(this.zoneIndex === DEATH_VALLEY_ZONE ? RUINED_PASSAGE_ZONE : DEEP_ZONE, height * 0.54);
      return;
    }

    const passageExit = glacialPassageExit(this.zoneIndex, this.player.x, this.player.y, width, height);
    if (passageExit) {
      this.player.x = passageExit.x;
      this.changeZone(passageExit.zone, passageExit.y);
      return;
    }

    if (this.zoneIndex === UNDERWORLD_2F_ZONE_INDEX && this.player.x >= width - 26) {
      this.changeZone(NEST_ZONE_INDEX, height * NEST_ENTRANCE.height * 0.6);
      this.player.x = width * NEST_ENTRANCE.width + 40;
      return;
    }
    if (this.zoneIndex === NEST_ZONE_INDEX && (
      (this.player.x <= 26 && this.player.y <= height * NEST_ENTRANCE.height) ||
      (this.player.y <= 26 && this.player.x <= width * NEST_ENTRANCE.width))) {
      this.changeZone(UNDERWORLD_2F_ZONE_INDEX, height * 0.52);
      this.player.x = width - 70;
      return;
    }

    if (this.player.y >= height - 22 && this.zoneIndex < LAST_DEPTH_ZONE_INDEX) {
      if (this.zoneIndex === DRAGON_ZONE_INDEX && !this.dragonPassUnlocked) {
        this.player.y = height - 26;
        this.audio.playDenied();
        this.showNotice('수룡을 한 번 토벌하면 아래 통로가 열립니다!');
        return;
      }
      const nextZone = ZONES[this.zoneIndex + 1];
      if (this.level >= nextZone.reqLevel) {
        this.requestZoneChange(this.zoneIndex + 1, 56);
        return;
      } else {
        this.player.y = height - 26;
        this.audio.playDenied();
        this.showNotice(`${nextZone.name} 입장은 Lv.${nextZone.reqLevel} 이상 필요합니다! (현재 Lv.${this.level})`);
      }
    }

    if (this.player.y <= 26 && this.zoneIndex > 0 && this.zoneIndex <= LAST_DEPTH_ZONE_INDEX) {
      this.changeZone(this.zoneIndex - 1, height - 56);
      return;
    }

    this.spawnTimer += dt;
    if (this.zoneIndex !== DRAGON_ZONE_INDEX && this.spawnTimer >= 2.2) {
      this.spawnTimer = 0;
      this.spawnOneFish(false);
    }

    this.updateSubmarineAura(dt);
    const zoneBeforeBoss = this.zoneIndex;
    this.updateDragon(dt);
    if (this.zoneIndex !== zoneBeforeBoss) return;
    this.helicoprion.update(heldByBoss ? rawDt : dt);
    // 보스 공격으로 쓰러지면 초심층으로 이동하므로 이번 프레임은 여기서 끝냅니다.
    if (this.zoneIndex !== zoneBeforeBoss) return;
    this.abyssDragon.update(dt);
    if (this.zoneIndex !== zoneBeforeBoss) return;
    this.mx3Boss.update(dt);
    this.baseEntrance.update(dt);
    this.mechadion.update(dt);
    this.gelaton.update(dt, rawDt, Boolean(this.keyH?.isDown) || this.gamepad.down(PAD.a));
    if (this.zoneIndex !== zoneBeforeBoss) return;
    this.megalodon.update(dt, rawDt);
    if (this.zoneIndex !== zoneBeforeBoss || this.mx3Boss.talking || this.baseEntrance.talking) return;
    if (this.gelaton.locksInput) return;
    this.updateShipWeapons(dt, rawDt);
    if (!this.baseEntrance.talking && !this.mechadion.locksInput) this.updateGuests(dt, rawDt);
    if (this.baseEntrance.talking || this.mechadion.locksInput) return;

    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      const previousX = b.gfx.x; const previousY = b.gfx.y;
      b.gfx.x += b.vx * dt;
      b.gfx.y += b.vy * dt;
      b.life -= dt;
      if (b.rainbow && 'setFillStyle' in b.gfx) {
        (b.gfx as Phaser.GameObjects.Arc).setFillStyle(Phaser.Display.Color.HSVToRGB((this.gameClock * 2.5 + b.life) % 1, 0.75, 1).color as number);
      }

      let hit = false;
      const dragonHitboxes = this.getDragonHitboxes();
      if (
        this.zoneIndex === DRAGON_ZONE_INDEX &&
        this.dragonSprite?.visible &&
        (this.dragonState === 'sleeping' || this.dragonState === 'awake') &&
        dragonHitboxes &&
        distanceToSegment(dragonHitboxes.head.x, dragonHitboxes.head.y, previousX, previousY, b.gfx.x, b.gfx.y) <= dragonHitboxes.head.radius
      ) {
        this.damageDragon(b.damage * 2, true, b.gfx.x, b.gfx.y);
        hit = true;
      } else if (
        this.zoneIndex === DRAGON_ZONE_INDEX &&
        this.dragonSprite?.visible &&
        (this.dragonState === 'sleeping' || this.dragonState === 'awake') &&
        dragonHitboxes &&
        segmentHitsRect(previousX, previousY, b.gfx.x, b.gfx.y, dragonHitboxes.body)
      ) {
        this.damageDragon(b.damage);
        hit = true;
      } else if (this.zoneIndex === NEST_ZONE_INDEX && this.helicoprion.hitSegment(previousX, previousY, b.gfx.x, b.gfx.y, 6, b.damage)) {
        hit = true;
      } else if (this.zoneIndex === ABYSS_ZONE_INDEX && this.abyssDragon.hitSegment(previousX, previousY, b.gfx.x, b.gfx.y, 0, b.damage)) {
        hit = true;
      }
      if (this.zoneIndex === DEATH_VALLEY_ZONE &&
          this.megalodon.hitSegment(previousX, previousY, b.gfx.x, b.gfx.y, 0, b.damage)) hit = true;
      if (this.zoneIndex === WAREHOUSE_ZONE &&
          this.gelaton.hitSegment(previousX, previousY, b.gfx.x, b.gfx.y, 0, b.damage)) hit = true;
      if (this.zoneIndex === BASE_ENTRANCE_ZONE &&
          this.baseEntrance.hitSegment(previousX, previousY, b.gfx.x, b.gfx.y, 0, b.damage)) {
        if (this.baseEntrance.talking) return;
        hit = true;
      }
      if (this.zoneIndex === MX3_ZONE_INDEX && this.damageBossesOnSegment(previousX, previousY, b.gfx.x, b.gfx.y, 0, b.damage)) {
        if (this.mechadion.locksInput) return;
        hit = true;
      }
      let directFish: FishEntity | undefined;
      for (const fish of this.fishList) {
        if (hit) break;
        if (fish.stunned || b.hitFish.has(fish)) continue;
        if (distanceToSegment(fish.sprite.x, fish.sprite.y, previousX, previousY, b.gfx.x, b.gfx.y) < 38) {
          b.hitFish.add(fish);
          directFish = fish;
          this.damageFish(fish, b.damage);
          if (!fish.stunned) { applyWeaponStatus(fish.status, b.weapon); this.refreshFishStatus(fish); }
          hit = !b.piercing;
          if (!b.piercing) break;
        }
      }
      if (hit && b.splash) this.voltSplash(b.gfx.x, b.gfx.y, b.splash, b.damage, directFish);

      if (
        hit ||
        b.life <= 0 ||
        b.gfx.x < -20 ||
        b.gfx.x > width + 20 ||
        b.gfx.y < -20 ||
        b.gfx.y > height + 20
      ) {
        b.gfx.destroy();
        this.bullets.splice(i, 1);
      }
    }

    for (let i = this.fishList.length - 1; i >= 0; i--) {
      const fish = this.fishList[i];
      const fishDt = rawDt > 0 ? fishMovementSeconds(fish.status, rawDt) * dt / rawDt : 0;
      const burnDamage = tickFishStatus(fish.status, rawDt);
      if (burnDamage > 0) this.damageFish(fish, burnDamage);
      this.refreshFishStatus(fish);
      if (fish.stunned) {
        fish.stunTimer -= dt;
        if (fish.stunTimer <= 0) {
          fish.stunned = false;
          fish.aggro = false;
          fish.hp = fish.spec.hp;
          if ('clearTint' in fish.sprite) {
            fish.sprite.clearTint();
          }
          fish.sprite.setAngle(0);
          fish.label.setText(this.formatFishLabel(fish));
        }
      } else if (fishDt <= 0) {
        // 마비는 이동과 접촉 공격만 막으며 수집 가능한 기절 상태와 구분합니다.
      } else if (fish.aggro) {
        const target = this.closestGuest(fish.sprite);
        const diver = target?.body ?? this.player;
        const dx = diver.x - fish.sprite.x;
        const dy = diver.y - fish.sprite.y;
        const dist = Math.hypot(dx, dy) || 1;
        const chaseSpeed = fish.spec.speed * 1.15;
        fish.sprite.x += (dx / dist) * chaseSpeed * fishDt;
        fish.sprite.y += (dy / dist) * chaseSpeed * fishDt;
        this.setFishFacing(fish.sprite, fish.spec, dx > 0);
        if (dist < 34) {
          if (target) this.damageGuest(target, fish.spec.attack ?? 5);
          else if (this.damagePlayer(fish.spec.attack ?? 5, fish.spec.name, true)) return;
        }
      } else {
        if (this.zoneIndex >= 2 && fish.spec.aggressive && !fish.spec.provokedOnly) {
          const diver = this.closestGuest(fish.sprite)?.body ?? this.player;
          const distToPlayer = Phaser.Math.Distance.Between(diver.x, diver.y, fish.sprite.x, fish.sprite.y);
          if (distToPlayer < 115) {
            fish.aggro = true;
            fish.label.setText(this.formatFishLabel(fish));
          }
        }
        fish.phase += fishDt * 2.5;
        fish.sprite.x += fish.vx * fishDt;
        fish.sprite.y = fish.baseY + Math.sin(fish.phase) * 12;

        if (fish.sprite.x < -50 && fish.vx < 0) {
          fish.vx = Math.abs(fish.vx);
          this.setFishFacing(fish.sprite, fish.spec, true);
        } else if (fish.sprite.x > width + 50 && fish.vx > 0) {
          fish.vx = -Math.abs(fish.vx);
          this.setFishFacing(fish.sprite, fish.spec, false);
        }
      }
      fish.label.setPosition(fish.sprite.x, fish.sprite.y - 30);
    }

    this.updateHud();
  }
}
