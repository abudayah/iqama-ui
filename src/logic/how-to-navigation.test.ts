import { describe, it, expect } from 'vitest';
import {
  clampSlideIndex,
  groupSlidesBySection,
  parseSlideParam,
  shouldTriggerSwipe,
} from './how-to-navigation';

describe('how-to-navigation', () => {
  describe('clampSlideIndex', () => {
    it('clamps negative, in-range, and out-of-range indices', () => {
      expect(clampSlideIndex(-5, 16)).toBe(0);
      expect(clampSlideIndex(0, 16)).toBe(0);
      expect(clampSlideIndex(7, 16)).toBe(7);
      expect(clampSlideIndex(15, 16)).toBe(15);
      expect(clampSlideIndex(20, 16)).toBe(15);
      expect(clampSlideIndex(3, 0)).toBe(0);
      expect(clampSlideIndex(Number.NaN, 16)).toBe(0);
    });
  });

  describe('parseSlideParam', () => {
    it('parses 1-based slide numbers into 0-based indices', () => {
      expect(parseSlideParam('1', 16)).toBe(0);
      expect(parseSlideParam('8', 16)).toBe(7);
      expect(parseSlideParam('16', 16)).toBe(15);
    });

    it('clamps values exceeding total and rejects invalid params', () => {
      expect(parseSlideParam('99', 16)).toBe(15);
      expect(parseSlideParam('0', 16)).toBe(0);
      expect(parseSlideParam('-2', 16)).toBe(0);
      expect(parseSlideParam('abc', 16)).toBe(0);
      expect(parseSlideParam(null, 16)).toBe(0);
    });
  });

  describe('shouldTriggerSwipe', () => {
    it('triggers next on strong left swipe and prev on strong right swipe', () => {
      expect(shouldTriggerSwipe(-75, 10)).toBe('next');
      expect(shouldTriggerSwipe(75, -10)).toBe('prev');
    });

    it('ignores short swipes below threshold', () => {
      expect(shouldTriggerSwipe(-30, 0)).toBeNull();
      expect(shouldTriggerSwipe(49, 0)).toBeNull();
    });

    it('ignores vertical-dominant gestures so page scroll is not hijacked', () => {
      expect(shouldTriggerSwipe(-60, 80)).toBeNull();
      expect(shouldTriggerSwipe(60, -55)).toBeNull();
    });
  });

  describe('groupSlidesBySection', () => {
    it('groups slides by section while preserving global 0-based indices', () => {
      const grouped = groupSlidesBySection([
        { id: 'a', section: 'Intro' },
        { id: 'b', section: 'Intro' },
        { id: 'c', section: 'Setup' },
      ]);
      expect(grouped).toEqual([
        {
          section: 'Intro',
          items: [
            { slide: { id: 'a', section: 'Intro' }, index: 0 },
            { slide: { id: 'b', section: 'Intro' }, index: 1 },
          ],
        },
        {
          section: 'Setup',
          items: [{ slide: { id: 'c', section: 'Setup' }, index: 2 }],
        },
      ]);
    });
  });
});
