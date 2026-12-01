import type { LanguageRegistration } from 'shiki';
import grammar from './plumb.tmLanguage.json';

export const plumbLanguage: LanguageRegistration = {
  ...(grammar as unknown as LanguageRegistration),
  name: 'plumb',
};
