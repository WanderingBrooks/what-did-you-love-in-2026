import type { MetadataRoute } from 'next';

// Keep search engines out. It's a link for friends and family.
const robots = (): MetadataRoute.Robots => ({
  rules: { userAgent: '*', disallow: '/' },
});

export default robots;
