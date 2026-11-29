import assert from 'node:assert/strict';
import test from 'node:test';
import { MECHADION, MECHADION_ATTACKS, advanceMechadion, damageMechadion, isMechadionSave, mechadionShielded,
  mechadionUnlocked, newMechadion, swordSafeZone } from '../.test-build/Mechadion.js';
import { newBaseEntrance } from '../.test-build/BaseEntrance.js';

test('cleared trio unlocks the wreck dialogue, descent and final battle', () => {
  assert.equal(mechadionUnlocked(), false);
  assert.equal(mechadionUnlocked(newBaseEntrance()), false);
  assert.equal(mechadionUnlocked({ phase: 'outro', hp: [0, 0, 0], line: 0 }), false);
  assert.equal(mechadionUnlocked({ phase: 'cleared', hp: [0, 0, 0], line: 0 }), true);
  const idle = newMechadion();
  const intro = advanceMechadion(idle);
  assert.equal(intro.phase, 'intro');
  assert.equal(damageMechadion(intro, 0, 4000), intro);
  const descent = advanceMechadion(advanceMechadion(intro));
  assert.equal(descent.phase, 'descent');
  const fight = advanceMechadion(descent);
  assert.deepEqual(fight, { phase: 'fight', line: 0, hp: 10000, parts: [1400, 1400, 1400] });
  for (const phase of [idle, intro, descent, fight]) assert.equal(isMechadionSave(phase), true);
  assert.equal(MECHADION.attack, 75);
  assert.equal(MECHADION.megaDamage, 200);
  assert.equal(MECHADION_ATTACKS.length, 6);
});

test('only the last part removes the green shield and causes 3000 damage once', () => {
  let boss = { ...newMechadion(), phase: 'fight' };
  boss = damageMechadion(boss, 2, 9000);
  boss = damageMechadion(boss, 0, 9000);
  assert.equal(boss.hp, 10000);
  assert.equal(damageMechadion(boss, 2, 9000), boss);
  assert.equal(mechadionShielded(boss), true);
  boss = damageMechadion(boss, 1, 9000);
  assert.equal(boss.hp, 7000);
  assert.equal(mechadionShielded(boss), false);
  boss = damageMechadion(boss, 1, 10);
  assert.equal(boss.hp, 6990);
  boss = damageMechadion(boss, 1, 6990);
  assert.equal(boss.phase, 'outro');
  assert.equal(isMechadionSave(boss), true);
  for (let i = 0; i < 3; i++) boss = advanceMechadion(boss);
  assert.equal(boss.phase, 'cleared');
  assert.equal(isMechadionSave(boss), true);
  assert.equal(isMechadionSave({ ...boss, parts: [0, 1, 0] }), false);
});

test('Blizzard Sword uses a distinct safe edge in both orientations', () => {
  for (const [w, h] of [[390, 844], [844, 390]]) {
    assert.equal(swordSafeZone('left', w * 0.15, h * 0.5, w, h), true);
    assert.equal(swordSafeZone('right', w * 0.85, h * 0.5, w, h), true);
    assert.equal(swordSafeZone('bottom', w * 0.5, h * 0.85, w, h), true);
    for (const edge of ['bottom', 'left', 'right']) assert.equal(swordSafeZone(edge, w * 0.5, h * 0.5, w, h), false);
  }
});
