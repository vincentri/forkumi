const clamp01 = (value: number): number => Math.min(Math.max(value, 0), 1);

export type ScrollProgress = {
  /** 0 when the top edge meets the bottom of the viewport, 1 once it is two thirds of the way up. */
  enter: number;
  /** 0 to 1 over the element's whole trip through the viewport. */
  pass: number;
  /** 0 until the top edge reaches the top of the viewport, 1 once the element has left. */
  exit: number;
};

export function scrollProgress(top: number, height: number, viewport: number): ScrollProgress {
  return {
    enter: clamp01((viewport - top) / (viewport * 0.66)),
    pass: clamp01((viewport - top) / (viewport + height)),
    exit: clamp01(-top / (height || 1)),
  };
}
