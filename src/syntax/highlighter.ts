import { createHighlighter, type Highlighter } from 'shiki';
import { plumbLanguage } from './plumb-lang';
import { plumbInkDark, plumbInkLight } from './shiki-themes';

let highlighterPromise: Promise<Highlighter> | undefined;

function getPlumbHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: [plumbInkLight, plumbInkDark],
      langs: [plumbLanguage, 'sh', 'bash', 'json', 'toml', 'text', 'lean', 'csv', 'lua', 'python'],
    });
  }
  return highlighterPromise;
}

export async function highlightCode(code: string, lang: string = 'plumb'): Promise<string> {
  const highlighter = await getPlumbHighlighter();
  return highlighter.codeToHtml(code.trimEnd(), {
    lang,
    themes: {
      light: 'plumb-ink-light',
      dark: 'plumb-ink-dark',
    },
    defaultColor: false,
  });
}
