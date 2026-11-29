import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BASE_ENTRANCE_ZONE, ENTRANCE_SHIPS, ENTRANCE_SHIP_HP, ENTRANCE_SHIP_ATTACK, ENTRANCE_INTRO, ENTRANCE_OUTRO,
  advanceBaseEntrance, baseEntranceUnlocked, damageEntranceShip, isBaseEntranceSave, newBaseEntrance,
} from '../.test-build/BaseEntrance.js';
import { newMX3 } from '../.test-build/MX3.js';
import { MAX_ZONE_INDEX } from '../.test-build/SaveGame.js';
import { BOSS_TRACKS, ZONE_TRACKS } from '../.test-build/ZoneMusic.js';

test('the surface route unlocks on the first defeat of M-X 3', () => {
  assert.equal(baseEntranceUnlocked(), false);
  assert.equal(baseEntranceUnlocked(newMX3()), false);
  assert.equal(baseEntranceUnlocked({ ...newMX3(), phase: 'fight' }), false);
  assert.equal(baseEntranceUnlocked({ hp: 0, phase: 'outro', line: 0 }), true);
  assert.equal(baseEntranceUnlocked({ hp: 0, phase: 'cleared', line: 0, choice: 0 }), true);
  assert.equal(MAX_ZONE_INDEX, BASE_ENTRANCE_ZONE);
  assert.ok(ZONE_TRACKS[BASE_ENTRANCE_ZONE]);
  assert.equal(BOSS_TRACKS.baseEntrance, 'base-entrance-battle.mp3');
});

test('all opening lines play before 3400 HP elemental ships enter, and all three defeats are required', () => {
  assert.equal(ENTRANCE_SHIP_HP, 3400);
  assert.equal(ENTRANCE_SHIP_ATTACK, 20);
  assert.deepEqual(ENTRANCE_SHIPS.map(ship => ship.ship), ['fire', 'ice', 'electric']);
  let state = advanceBaseEntrance(newBaseEntrance());
  for (let i = 0; i < ENTRANCE_INTRO.length; i++) {
    assert.equal(state.phase, 'intro');
    assert.equal(state.line, i);
    assert.equal(isBaseEntranceSave(state), true);
    assert.equal(damageEntranceShip(state, 0, 3500), state);
    state = advanceBaseEntrance(state);
  }
  assert.equal(state.phase, 'fight');
  assert.deepEqual(state.hp, [3400, 3400, 3400]);
  state = damageEntranceShip(state, 2, 3399);
  assert.deepEqual(state.hp, [3400, 3400, 1]);
  state = damageEntranceShip(state, 1, 4000);
  assert.equal(state.phase, 'fight');
  state = damageEntranceShip(state, 2, 20);
  assert.equal(state.phase, 'fight');
  state = damageEntranceShip(state, 0, 4000);
  for (let i = 0; i < ENTRANCE_OUTRO.length; i++) {
    assert.equal(state.phase, 'outro');
    assert.equal(state.line, i);
    state = advanceBaseEntrance(state);
  }
  assert.equal(state.phase, 'cleared');
  assert.equal(advanceBaseEntrance(state), state);
  assert.equal(isBaseEntranceSave(state), true);
  assert.equal(isBaseEntranceSave({ ...state, hp: [0, 0, 1] }), false);
});
