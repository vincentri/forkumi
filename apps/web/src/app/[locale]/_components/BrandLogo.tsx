import type { ReactElement } from "react";

import { BRAND_MARK_FALLBACK, resolveAssetUrl } from "../../front-page-settings";

type BrandLogoProps = {
  logo: string | undefined;
  siteName: string | undefined;
};

/** CMS logo, or the bundled brand mark plus the site name when no logo is available. */
export function BrandLogo({ logo, siteName }: BrandLogoProps): ReactElement {
  const name = siteName?.trim() || "Forkumi";
  const src = resolveAssetUrl(logo);

  if (src) return <img src={src} alt={name} />;

  return (
    <>
      <img src={BRAND_MARK_FALLBACK} alt={name} width={40} height={40} />
      <span aria-hidden="true">{name}</span>
    </>
  );
}
