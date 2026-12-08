import { describe, expect, it } from 'vitest';
import {
  COLLECTIBLE_FLOWERS,
  DEFAULT_GARDEN_STORY,
} from '../src/config/gardenStory';
import {
  detectAreaAt,
  GARDEN_AREAS,
  getPathWeight,
  getSunsetFactorAt,
  getTerrainHeight,
  LANDMARKS,
  POND_CENTER,
  POND_WATER_Y,
} from '../src/config/gardenWorld';

describe('Garden world terrain, areas, and landmarks', () => {
  it('defines all 6 explorable areas without gaps', () => {
    expect(GARDEN_AREAS).toHaveLength(6);
    const ids = GARDEN_AREAS.map((a) => a.id);
    expect(ids).toEqual([
      'entrance',
      'meadow',
      'wishing-tree',
      'pond',
      'letterbox',
      'sunset',
    ]);
  });

  it('produces finite, well-formed terrain elevations at every landmark and collectible', () => {
    for (const [name, coords] of Object.entries(LANDMARKS)) {
      const y = getTerrainHeight(coords[0], coords[1]);
      expect(Number.isFinite(y), `${name} height should be finite`).toBe(true);
      if (name !== 'distantCottagePos') {
        expect(y, `${name} should stay above pond bed`).toBeGreaterThan(-0.5);
      }
    }

    for (const flower of COLLECTIBLE_FLOWERS) {
      const y = getTerrainHeight(flower.position[0], flower.position[1]);
      expect(Number.isFinite(y)).toBe(true);
      expect(y).toBeGreaterThan(0.1);
    }

    // Pond center dips below pond water level
    expect(getTerrainHeight(POND_CENTER[0], POND_CENTER[1])).toBeLessThan(POND_WATER_Y);
    // Pond pier stays above pond water level
    expect(getTerrainHeight(LANDMARKS.pondTouchPos[0], LANDMARKS.pondTouchPos[1])).toBeGreaterThan(
      POND_WATER_Y,
    );
  });

  it('transitions smoothly from daytime to sunset as Viktorie walks north to Sunset Garden', () => {
    expect(getSunsetFactorAt(40, false)).toBe(0);
    expect(getSunsetFactorAt(-48, false)).toBeGreaterThan(0.95);
    expect(getSunsetFactorAt(40, true)).toBe(1);
  });

  it('detects area membership and stone path weights accurately', () => {
    expect(detectAreaAt(0, 38).id).toBe('entrance');
    expect(detectAreaAt(-2, 4).id).toBe('meadow');
    expect(detectAreaAt(34, 8).id).toBe('wishing-tree');
    expect(detectAreaAt(-34, -6).id).toBe('pond');
    expect(detectAreaAt(-11, -29).id).toBe('letterbox');
    expect(detectAreaAt(16, -48).id).toBe('sunset');

    expect(getPathWeight(0, 48)).toBeGreaterThan(0.8);
    expect(getPathWeight(40, 40)).toBe(0);
  });

  it('contains all required central story lines and personal messages', () => {
    expect(DEFAULT_GARDEN_STORY.centralMessage).toBe('HE LOVES YOU, VIKTORIE. ♡');
    expect(DEFAULT_GARDEN_STORY.opening.signTitle).toBe("Viktorie's Garden");
    expect(DEFAULT_GARDEN_STORY.daisyGame.finalHeadline).toBe('HE LOVES YOU. ♡');
    expect(DEFAULT_GARDEN_STORY.endingCinematic.finalHeadline).toBe('HE LOVES YOU, VIKTORIE. ♡');
    expect(DEFAULT_GARDEN_STORY.hiddenNotes).toHaveLength(5);
    expect(DEFAULT_GARDEN_STORY.personalLetter.salutation).toBe('Dear Viktorie,');
    expect(DEFAULT_GARDEN_STORY.personalLetter.closing).toBe('With lots of love. ♡');
  });
});
