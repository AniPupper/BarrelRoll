import type { MapDefinition } from '../shared/contracts';

// Extend the open shoulder in Freeplay while keeping each break's barrels,
// launch zones, and spawn at their existing physical positions.
const LENGTH_MULTIPLIER = 1.3;

export function freeSurfMap(map: MapDefinition): MapDefinition {
  const rescale = <T extends { start01: number; end01: number }>(section: T): T => ({
    ...section,
    start01: section.start01 / LENGTH_MULTIPLIER,
    end01: section.end01 / LENGTH_MULTIPLIER,
  });
  return {
    ...map,
    wave: {
      ...map.wave,
      rideLengthM: map.wave.rideLengthM * LENGTH_MULTIPLIER,
      barrelSections: map.wave.barrelSections.map(rescale),
      launchSections: map.wave.launchSections.map(rescale),
    },
    spawn: { ...map.spawn, along01: map.spawn.along01 / LENGTH_MULTIPLIER },
  };
}
