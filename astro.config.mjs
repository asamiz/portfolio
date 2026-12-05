import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://ahmedsami.me',
  integrations: [
    // Hybris invite pages are for people with a link, not for search engines.
    sitemap({ filter: (page) => !page.includes('/hybris/') }),
  ],
  markdown: {
    // The design shows code blocks as plain monospace text, without colors.
    syntaxHighlight: false,
  },
});
