import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  output: 'standalone',
  // `next dev` refuses its scripts to any host but localhost. The dev stack
  // is reached over the tailnet (tailscale/serve.sh in homelab), so allow
  // tailnet hostnames. Has no effect on production builds.
  allowedDevOrigins: ['**.ts.net'],
};

export default withNextIntl(nextConfig);
