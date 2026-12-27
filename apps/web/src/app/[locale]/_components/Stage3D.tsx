"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import type { Stage } from "../../stage/stage";

function canRender3D(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !connection?.saveData && "WebGL2RenderingContext" in window;
}

/** Loads the 3D stage once the page is idle. Slots keep their static fallback until then. */
export function Stage3D(): null {
  const pathname = usePathname();
  const stage = useRef<Stage | null>(null);

  useEffect(() => {
    if (!canRender3D()) return;
    let cancelled = false;

    const start = async (): Promise<void> => {
      try {
        const { createStage } = await import("../../stage/stage");
        if (cancelled) return;
        stage.current = createStage(matchMedia("(prefers-reduced-motion: reduce)").matches);
      } catch {
        // No WebGL context or the chunk failed to load: the static fallbacks stay in place.
      }
    };

    // Safari has no requestIdleCallback.
    const idle = "requestIdleCallback" in window;
    const handle = idle
      ? requestIdleCallback(() => void start(), { timeout: 1500 })
      : setTimeout(() => void start(), 200);

    return () => {
      cancelled = true;
      if (idle) cancelIdleCallback(handle as number);
      else clearTimeout(handle);
      stage.current?.dispose();
      stage.current = null;
    };
  }, []);

  useEffect(() => {
    stage.current?.rescan();
  }, [pathname]);

  return null;
}
