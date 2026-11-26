import { defineConfig } from 'astro/config';

// GitHub Pages : https://<pseudo>.github.io/devenir-prof/
// SITE_URL est fourni par le workflow (.github/workflows/deploy.yml).
export default defineConfig({
  site: process.env.SITE_URL || 'https://example.github.io',
  base: '/devenir-prof/',
  trailingSlash: 'always',
});
