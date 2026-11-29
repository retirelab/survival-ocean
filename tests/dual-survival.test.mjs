import assert from 'node:assert/strict';
import test from 'node:test';
import { DUAL_CAPACITY, DualLobby, applyPilotUpgrade, newUpgradeStats, occupiedSubmarine, standardPads } from '../.test-build/DualSurvival.js';
import { GamepadControls, PAD } from '../.test-build/GamepadControls.js';

const pad = (index, presses = []) => ({
  id: 'Xbox Wireless Controller', index, connected: true, mapping: 'standard', axes: [0, 0, 0, 0],
  buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: presses.includes(i), value: Number(presses.includes(i)) })),
});

test('the two-player lobby allows controller reassignment and keeps 3P inactive', () => {
  const lobby = new DualLobby();
  const [first, second] = [pad(0), pad(3)];
  lobby.sync([first, second]);
  assert.equal(lobby.assign(first, 2), false);
  assert.equal(lobby.assign(first, 1), true);
  assert.equal(lobby.assign(second, 1), false);
  assert.equal(lobby.assign(second, 0), true);
  assert.equal(lobby.ready, true);
  assert.equal(lobby.slots[0].index, 3);
  lobby.sync([first]);
  assert.equal(lobby.ready, false);
  assert.equal(lobby.slots[0], undefined);
  assert.equal(lobby.slots[1], undefined);
});

test('three-player selection needs all slots and rejects four controllers', () => {
  const lobby = new DualLobby();
  const pads = [pad(0), pad(1), pad(2)];
  lobby.sync(pads);
  assert.ok(lobby.assign(pads[0], 2));
  assert.ok(lobby.assign(pads[1], 0));
  assert.equal(lobby.ready, false);
  lobby.move(pads[2], 1);
  assert.equal(lobby.cursor(pads[2]), 2);
  assert.ok(lobby.assign(pads[2], 1));
  assert.equal(lobby.ready, true);
  lobby.sync([...pads, pad(3)]);
  assert.equal(lobby.ready, false);
  assert.equal(lobby.assign(pads[0], 2), false);
  assert.equal(standardPads([null, pad(0), { ...pad(1), mapping: '' }]).length, 1);
});

test('assigned gamepad controls do not fall back to a different connected controller', () => {
  const controls = new GamepadControls();
  controls.update([pad(0, [PAD.a]), pad(1, [PAD.x])], 0, 1);
  assert.equal(controls.justPressed(PAD.a), false);
  assert.equal(controls.firePressed, true);
  controls.update([pad(0, [PAD.a]), null], 16, 1);
  assert.equal(controls.down(PAD.a), false);
  assert.equal(controls.fireDown, false);
});

test('guest upgrades are independent and occupied craft becomes available after switching', () => {
  const pilot = newUpgradeStats(), guest = newUpgradeStats();
  applyPilotUpgrade(pilot, 'attack', 0);
  applyPilotUpgrade(guest, 'defense', 0);
  assert.deepEqual([pilot.attackMultiplier, pilot.defenseMultiplier], [2, 1]);
  assert.deepEqual([guest.attackMultiplier, guest.defenseMultiplier], [1, 2]);
  assert.equal(DUAL_CAPACITY, 24);
  assert.equal(occupiedSubmarine(['ice', 'basic', 'basic'], 'ice', 2), 0);
  assert.equal(occupiedSubmarine(['sturdy', 'basic', 'basic'], 'ice', 2), -1);
  assert.equal(occupiedSubmarine(['sturdy', 'basic', 'basic'], 'basic', 2), -1);
});
