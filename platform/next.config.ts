import type { NextConfig } from 'next';

/* AIC Creator Platform. Stage 12 is a straight port of the static front end, so nothing here changes how a
   page looks: no image optimisation (the pages keep their own picture and srcset markup) and no trailing slash. */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
};

export default nextConfig;
