import { defineConfig, passthroughImageService } from 'astro/config';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { plumbLanguage } from './src/syntax/plumb-lang.ts';
import { plumbObsidianTheme, plumbPaperTheme } from './src/syntax/shiki-themes.ts';

export default defineConfig({
  site: 'https://plumb-lang.org',
  output: 'static',
  image: {
    service: passthroughImageService(),
  },
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
    shikiConfig: {
      langs: [plumbLanguage, 'sh', 'bash', 'json', 'toml', 'markdown', 'plaintext'],
      themes: {
        light: plumbPaperTheme,
        dark: plumbObsidianTheme,
      },
      defaultColor: false,
      wrap: false,
    },
  },
});
