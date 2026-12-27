import {
  DefaultLoadingManager,
  DirectionalLight,
  HemisphereLight,
  Material,
  Mesh,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Texture,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

import { createScene, type StageName, type StageScene } from "./scenes.ts";

export type Stage = {
  /** Looks for `[data-stage]` slots again, after a route change swapped the page. */
  rescan: () => void;
  dispose: () => void;
};

type Slot = { element: HTMLElement; scene: StageScene; started: number };

const HOP_SECONDS = 0.95;
const clamp01 = (value: number): number => Math.min(Math.max(value, 0), 1);

function disposeScene({ root }: StageScene): void {
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    const materials: Material[] = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of materials) {
      for (const value of Object.values(material)) if (value instanceof Texture) value.dispose();
      material.dispose();
    }
  });
}

/**
 * One WebGL renderer for the whole site. Its canvas moves into whichever slot is on
 * screen, and rendering stops while none is. `still` draws single frames, for
 * visitors who prefer reduced motion.
 */
export function createStage(still: boolean): Stage {
  const compact = matchMedia("(max-width: 760px)").matches;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, compact ? 1.5 : 2));
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const world = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  world.environment = environment.texture;
  world.environmentIntensity = 0.5;

  const key = new DirectionalLight("#fff3e2", 2.1);
  key.position.set(3.2, 5.5, 6);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(compact ? 1024 : 2048);
  key.shadow.radius = 5;
  key.shadow.normalBias = 0.04;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 });
  // Lavender bounce from below keeps white vinyl readable on the cream page.
  world.add(key, new HemisphereLight("#ffffff", "#a98be0", 0.9));

  const camera = new PerspectiveCamera(26, 1, 0.1, 60);
  const slots = new Map<HTMLElement, Slot>();
  const visible = new Set<HTMLElement>();
  const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
  let active: Slot | null = null;
  let raf = 0;
  let last = 0;
  let hopStarted = -Infinity;
  let lost = false;

  function resize(): void {
    if (!active) return;
    const { clientWidth: width, clientHeight: height } = active.element;
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const { view } = active.scene;
    const span = Math.max(view.height, view.width / camera.aspect);
    camera.position.z = span / 2 / Math.tan((camera.fov * Math.PI) / 360) + 1;
    camera.updateProjectionMatrix();
    if (still) draw(performance.now());
  }

  function draw(now: number): void {
    if (!active) return;
    const delta = Math.min((now - last) / 1000, 0.1);
    last = now;
    const follow = 1 - Math.exp(-delta * 6);
    pointer.smoothX += (pointer.x - pointer.smoothX) * follow;
    pointer.smoothY += (pointer.y - pointer.smoothY) * follow;

    const rect = active.element.getBoundingClientRect();
    const hop = (now - hopStarted) / 1000 / HOP_SECONDS;
    active.scene.update({
      time: still ? 1.2 : (now - active.started) / 1000,
      pointerX: pointer.smoothX,
      pointerY: pointer.smoothY,
      enter: still ? 1 : clamp01((innerHeight - rect.top) / rect.height),
      exit: still ? 0 : clamp01(-rect.top / rect.height),
      hop: !still && hop < 1 ? hop : 0,
    });
    renderer.render(world, camera);
    active.element.classList.add("live");
  }

  function loop(now: number): void {
    draw(now);
    raf = requestAnimationFrame(loop);
  }

  function sync(): void {
    cancelAnimationFrame(raf);
    const element = [...visible].at(-1);
    const next = element ? (slots.get(element) ?? null) : null;
    if (next && next !== active) {
      if (active) world.remove(active.scene.root);
      active?.element.classList.remove("live");
      active = next;
      active.started ||= performance.now();
      world.add(active.scene.root);
      active.element.append(canvas);
      resize();
    }
    if (!next || document.hidden || lost) return;
    last = performance.now();
    if (still) draw(last);
    else raf = requestAnimationFrame(loop);
  }

  const resizer = new ResizeObserver(resize);
  const watcher = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const element = target as HTMLElement;
        if (isIntersecting) visible.add(element);
        else visible.delete(element);
      }
      sync();
    },
    { rootMargin: "80px" },
  );

  function rescan(): void {
    for (const [element, slot] of slots) {
      if (element.isConnected) continue;
      watcher.unobserve(element);
      resizer.unobserve(element);
      visible.delete(element);
      slots.delete(element);
      if (active === slot) {
        world.remove(slot.scene.root);
        active = null;
      }
      disposeScene(slot.scene);
    }
    for (const element of document.querySelectorAll<HTMLElement>("[data-stage]")) {
      if (slots.has(element)) continue;
      const images = JSON.parse(element.dataset.images ?? "[]") as string[];
      const scene = createScene(element.dataset.stage as StageName, images);
      slots.set(element, { element, scene, started: 0 });
      watcher.observe(element);
      resizer.observe(element);
    }
    sync();
  }

  const onPointer = (event: PointerEvent): void => {
    if (!active || event.pointerType === "touch") return;
    const rect = active.element.getBoundingClientRect();
    pointer.x = Math.max(
      -1,
      Math.min(1, (event.clientX - rect.left - rect.width / 2) / (innerWidth / 2)),
    );
    pointer.y = Math.max(
      -1,
      Math.min(1, (event.clientY - rect.top - rect.height / 2) / (innerHeight / 2)),
    );
  };
  const onClick = (): void => {
    const now = performance.now();
    if (now - hopStarted > HOP_SECONDS * 1000) hopStarted = now;
  };
  const onLost = (event: Event): void => {
    event.preventDefault();
    lost = true;
    active?.element.classList.remove("live");
    cancelAnimationFrame(raf);
  };
  const onRestored = (): void => {
    lost = false;
    sync();
  };

  canvas.addEventListener("click", onClick);
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("visibilitychange", sync);
  // Still frames are not redrawn, so textures that arrive late need one more pass.
  if (still) DefaultLoadingManager.onLoad = () => draw(performance.now());
  rescan();

  return {
    rescan,
    dispose() {
      cancelAnimationFrame(raf);
      watcher.disconnect();
      resizer.disconnect();
      removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", sync);
      active?.element.classList.remove("live");
      for (const { scene } of slots.values()) disposeScene(scene);
      environment.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
