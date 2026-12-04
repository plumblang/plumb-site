export interface DocSection {
  key: string;
  label: string;
}

export interface DocVersion {
  id: string;
  label: string;
  prefix: string;
  latest?: boolean;
}

export const DOC_SECTIONS: readonly DocSection[] = [
  { key: 'Getting Started', label: 'Getting Started' },
  { key: 'Language & Data', label: 'Language & Data' },
  { key: 'Physics & Modeling', label: 'Physics & Modeling' },
  { key: 'Verification & Tooling', label: 'Verification & Tooling' },
  { key: 'Standard Library', label: 'Standard Library' },
] as const;

// Version registry for future frozen releases (e.g. 0.1, 0.2).
// Keep `archived` empty until 0.1 ships so there is no version-switcher chrome for a single version.
export const DOCS_VERSIONS: {
  current: DocVersion;
  archived: readonly DocVersion[];
} = {
  current: {
    id: 'latest',
    label: 'Latest',
    prefix: '/docs',
    latest: true,
  },
  archived: [],
};

export function docHref(slug: string, version: string = 'latest'): string {
  const cleanSlug = slug.replace(/^[^/]+\//, '');
  const base =
    version === 'latest'
      ? DOCS_VERSIONS.current.prefix
      : DOCS_VERSIONS.archived.find((v) => v.id === version)?.prefix ?? `/docs/${version}`;
  return cleanSlug === 'quickstart' ? base : `${base}/${cleanSlug}`;
}
