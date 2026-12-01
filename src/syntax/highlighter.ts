import { createHighlighter, type Highlighter } from 'shiki';
import { plumbLanguage } from './plumb-lang';
import { plumbObsidianTheme, plumbPaperTheme } from './shiki-themes';

let highlighterPromise: Promise<Highlighter> | undefined;

export function getPlumbHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: [plumbPaperTheme, plumbObsidianTheme],
      langs: [plumbLanguage, 'sh', 'bash', 'json', 'toml', 'text'],
    });
  }
  return highlighterPromise;
}

export async function highlightCode(code: string, lang: string = 'plumb'): Promise<string> {
  const highlighter = await getPlumbHighlighter();
  return highlighter.codeToHtml(code.trimEnd(), {
    lang,
    themes: {
      light: 'plumb-paper',
      dark: 'plumb-obsidian',
    },
    defaultColor: false,
  });
}
