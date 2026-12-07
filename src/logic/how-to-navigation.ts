/**
 * Pure navigation helpers for the Partner Masjid Admin How-To slideshow.
 */

export const DEFAULT_SWIPE_THRESHOLD_PX = 50;
export const SWIPE_HORIZONTAL_RATIO = 1.2;

/**
 * Clamp a 0-based slide index into [0, total - 1].
 */
export function clampSlideIndex(index: number, total: number): number {
  if (total <= 0 || !Number.isFinite(index)) return 0;
  const truncated = Math.trunc(index);
  if (truncated < 0) return 0;
  if (truncated >= total) return total - 1;
  return truncated;
}

/**
 * Parse a 1-based `?slide=N` query parameter into a 0-based slide index.
 * Invalid, non-numeric, or <= 0 values fall back to 0; values > total clamp to total - 1.
 */
export function parseSlideParam(param: string | null, total: number): number {
  if (!param || total <= 0) return 0;
  const trimmed = param.trim();
  if (!/^\d+$/.test(trimmed)) return 0;
  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 0;
  return clampSlideIndex(parsed - 1, total);
}

/**
 * Determine whether a touch gesture should advance or rewind the slideshow.
 * Requires horizontal distance >= threshold and clearly dominant over vertical movement
 * so normal vertical scrolling on mobile is never hijacked.
 */
export function shouldTriggerSwipe(
  dx: number,
  dy: number,
  threshold = DEFAULT_SWIPE_THRESHOLD_PX,
): 'next' | 'prev' | null {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return null;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);
  if (absDx < threshold) return null;
  if (absDx <= absDy * SWIPE_HORIZONTAL_RATIO) return null;
  return dx < 0 ? 'next' : 'prev';
}

export interface SectionGroup<T> {
  section: string;
  items: Array<{ slide: T; index: number }>;
}

/**
 * Group slides by their `section` while preserving original slide order and 0-based indices.
 */
export function groupSlidesBySection<T extends { section: string }>(
  slides: readonly T[],
): SectionGroup<T>[] {
  const groups: SectionGroup<T>[] = [];
  const bySection = new Map<string, SectionGroup<T>>();

  slides.forEach((slide, index) => {
    let group = bySection.get(slide.section);
    if (!group) {
      group = { section: slide.section, items: [] };
      bySection.set(slide.section, group);
      groups.push(group);
    }
    group.items.push({ slide, index });
  });

  return groups;
}
