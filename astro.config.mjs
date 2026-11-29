import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://工具.肏.top',
  integrations: [sitemap()],
  output: 'static'
});
