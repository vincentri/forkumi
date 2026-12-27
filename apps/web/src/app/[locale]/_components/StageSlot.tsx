import type { ReactElement } from "react";

import type { StageName } from "../../stage/scenes";

type StageSlotProps = {
  scene: StageName;
  /** Textures for scenes that show client work. */
  images?: string[];
};

/** Decorative space that Stage3D fills with a scene. Must not have children: the canvas moves in and out. */
export function StageSlot({ scene, images }: StageSlotProps): ReactElement {
  return (
    <div
      className={`stage stage-${scene}`}
      data-stage={scene}
      data-images={images ? JSON.stringify(images) : undefined}
      aria-hidden="true"
    />
  );
}
