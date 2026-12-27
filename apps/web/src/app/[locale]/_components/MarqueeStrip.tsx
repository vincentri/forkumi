import type { ReactElement } from "react";

type MarqueeStripProps = {
  items: string[];
  className?: string;
  /** Repeats content that is already on the page, so assistive tech should skip it. */
  decorative?: boolean;
};

const GAP = "\u00A0\u00A0\u00A0";

export function MarqueeStrip({
  items,
  className = "",
  decorative = false,
}: MarqueeStripProps): ReactElement {
  const text = items.map((item) => `✦ ${item}`).join(GAP) + GAP;
  return (
    <div className={`strip ${className}`} aria-hidden={decorative || undefined}>
      <div className="t">
        <span>{text}</span>
        <span aria-hidden="true">{text}</span>
      </div>
    </div>
  );
}
