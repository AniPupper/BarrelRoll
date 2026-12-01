import assert from 'node:assert/strict';
import test from 'node:test';
import { freeSurfMap } from '../../src/app/freeSurfMap';
import type { ControlFrame } from '../../src/engine/input';
import { validateMap } from '../../src/engine/map';
import { SurfSimulation } from '../../src/engine/simulation';
import { maps, MAP_ORDER } from '../../src/maps';
import { FixtureTrickController } from '../engine/fixtures';

test('Freeplay has a longer ride without moving each map’s original features', () => {
  for (const id of MAP_ORDER) {
    const original = maps[id];
    const extended = freeSurfMap(original);
    assert.doesNotThrow(() => validateMap(extended));
    assert.ok(extended.wave.rideLengthM > original.wave.rideLengthM, id);
    assert.equal(extended.spawn.along01 * extended.wave.rideLengthM,
      original.spawn.along01 * original.wave.rideLengthM, id);
    for (const kind of ['barrelSections', 'launchSections'] as const) {
      original.wave[kind].forEach((section, index) => {
        const next = extended.wave[kind][index];
        assert.ok(Math.abs(next.start01 * extended.wave.rideLengthM -
          section.start01 * original.wave.rideLengthM) < 1e-9, id);
        assert.ok(Math.abs(next.end01 * extended.wave.rideLengthM -
          section.end01 * original.wave.rideLengthM) < 1e-9, id);
      });
    }
  }
});

test('Pipeline continues beyond its old endpoint in Freeplay', () => {
  const map = freeSurfMap(maps.pipeline);
  const sim = new SurfSimulation(map, 'free-surf', 8, new FixtureTrickController(), () => {});
  sim.start();
  const frame: ControlFrame = { steer: 0, wallRide: 0, jumpChargeS: null,
    trick: { spinAxis: 0, flipAxis: 0 } };
  for (let i = 0; i < 6000 && sim.alongM <= maps.pipeline.wave.rideLengthM + 10; i++) {
    sim.step(frame);
  }
  assert.ok(sim.alongM > maps.pipeline.wave.rideLengthM + 10);
  assert.equal(sim.ended, false);
});
