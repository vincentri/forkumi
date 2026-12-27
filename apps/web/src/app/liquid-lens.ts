export type LensShape = {
  width: number;
  height: number;
  radius: number;
  /** Width of the curved rim that bends light. The middle stays flat and undistorted. */
  bezel: number;
};

const NEUTRAL = 128;

/**
 * RGBA displacement map of a rounded glass slab, for feDisplacementMap. Red moves
 * pixels along x and green along y, 128 meaning "stay". The rim curves like a convex
 * lens edge, so it shows what lies further inside, more strongly towards the border.
 */
export function lensMap({ width, height, radius, bezel }: LensShape): Uint8ClampedArray {
  const data = new Uint8ClampedArray(width * height * 4);
  const r = Math.min(radius, width / 2, height / 2);
  for (let row = 0; row < height; row++) {
    for (let column = 0; column < width; column++) {
      const x = column + 0.5 - width / 2;
      const y = row + 0.5 - height / 2;
      // Signed distance and outward normal of a rounded rectangle.
      const qx = Math.abs(x) - width / 2 + r;
      const qy = Math.abs(y) - height / 2 + r;
      const cornerX = Math.max(qx, 0);
      const cornerY = Math.max(qy, 0);
      const corner = Math.hypot(cornerX, cornerY);
      const inside = r - corner - Math.min(Math.max(qx, qy), 0);
      let nx = 0;
      let ny = 0;
      if (corner > 0) {
        nx = cornerX / corner;
        ny = cornerY / corner;
      } else if (qx > qy) nx = 1;
      else ny = 1;

      const depth = Math.min(Math.max(1 - inside / bezel, 0), 1);
      const bend = 1 - Math.sqrt(1 - depth * depth);
      const i = (row * width + column) * 4;
      data[i] = NEUTRAL - Math.sign(x) * nx * bend * 127;
      data[i + 1] = NEUTRAL - Math.sign(y) * ny * bend * 127;
      data[i + 2] = NEUTRAL;
      data[i + 3] = 255;
    }
  }
  return data;
}

const SVG = "http://www.w3.org/2000/svg";
const LENSES = "nav,.fab,.btn.ghost,#cursor";

/** Only Chromium renders SVG filters in backdrop-filter; others claim support and drop the blur. */
function canRefract(): boolean {
  const { userAgentData } = navigator as Navigator & {
    userAgentData?: { brands: Array<{ brand: string }> };
  };
  return !!userAgentData?.brands.some(({ brand }) => brand === "Chromium");
}

function createFilter(id: string, shape: LensShape, scale: number): SVGFilterElement | null {
  const canvas = document.createElement("canvas");
  canvas.width = shape.width;
  canvas.height = shape.height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const image = context.createImageData(shape.width, shape.height);
  image.data.set(lensMap(shape));
  context.putImageData(image, 0, 0);

  const size = { x: "0", y: "0", width: `${shape.width}`, height: `${shape.height}` };
  const make = <K extends keyof SVGElementTagNameMap>(
    name: K,
    attributes: Record<string, string>,
  ): SVGElementTagNameMap[K] => {
    const element = document.createElementNS(SVG, name);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    return element;
  };
  const filter = make("filter", {
    id,
    filterUnits: "userSpaceOnUse",
    "color-interpolation-filters": "sRGB",
    ...size,
  });
  filter.append(
    make("feImage", { href: canvas.toDataURL(), result: "map", ...size }),
    make("feDisplacementMap", {
      in: "SourceGraphic",
      in2: "map",
      scale: `${scale}`,
      xChannelSelector: "R",
      yChannelSelector: "G",
    }),
  );
  return filter;
}

/**
 * Gives every glass control a lens cut to its exact size, exposed to CSS as --lens.
 * Browsers that cannot refract keep the frosted look from glass.css.
 */
export function mountLenses(): () => void {
  if (!canRefract() || matchMedia("(prefers-reduced-transparency: reduce)").matches) {
    return () => {};
  }
  const defs = document.createElementNS(SVG, "svg");
  defs.setAttribute("aria-hidden", "true");
  defs.style.cssText = "position:absolute;width:0;height:0";
  document.body.append(defs);

  const known = new Set<string>();
  const pending = new Set<HTMLElement>();
  let timer = 0;

  const cut = (element: HTMLElement): void => {
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    if (width === 0 || height === 0) return;
    const radius = Math.min(Number.parseFloat(getComputedStyle(element).borderRadius) || 0, 999);
    const id = `lens-${width}-${height}-${Math.round(radius)}`;
    if (!known.has(id)) {
      const bezel = Math.min(height * 0.42, 26);
      const filter = createFilter(id, { width, height, radius, bezel }, bezel * 1.7);
      if (!filter) return;
      defs.append(filter);
      known.add(id);
    }
    element.style.setProperty("--lens", `url(#${id})`);
  };

  // Sizes animate, so cut the lens once an element has settled.
  const observer = new ResizeObserver((entries) => {
    for (const { target } of entries) pending.add(target as HTMLElement);
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      pending.forEach(cut);
      pending.clear();
    }, 90);
  });
  const elements = document.querySelectorAll<HTMLElement>(LENSES);
  elements.forEach((element) => observer.observe(element));

  return () => {
    clearTimeout(timer);
    observer.disconnect();
    elements.forEach((element) => element.style.removeProperty("--lens"));
    defs.remove();
  };
}
