import type { ThemeRegistration } from 'shiki';

/**
 * Restrained Swiss archival-paper theme tuned specifically to Plumb's TextMate scopes.
 * High-contrast monochrome backbone with quiet scientific ink differentiation for units,
 * clauses, verification kernels, numbers, and verdicts.
 */
export const plumbPaperTheme: ThemeRegistration = {
  name: 'plumb-paper',
  type: 'light',
  colors: {
    'editor.background': '#F5F4EF',
    'editor.foreground': '#14171C',
  },
  tokenColors: [
    {
      scope: ['comment', 'comment.line.double-dash.plumb', 'punctuation.definition.comment.plumb'],
      settings: { foreground: '#6E7480', fontStyle: 'italic' },
    },
    {
      scope: [
        'storage.type.plumb',
        'storage.type.assumption.plumb',
        'storage.type.artifact.plumb',
        'storage.type.table.plumb',
        'storage.type.convention.plumb',
        'storage.type.observable.plumb',
        'storage.type.role.plumb',
        'storage.type.theory.plumb',
        'storage.type.reduction.plumb',
        'storage.type.bridge.plumb',
        'storage.type.def.plumb',
        'storage.type.condition.plumb',
        'storage.type.claim.plumb',
        'storage.type.compare.plumb',
        'storage.type.scope.plumb',
        'keyword.control.import.plumb',
        'keyword.control.quantifier.plumb',
        'keyword.control',
        'storage.type',
      ],
      settings: { foreground: '#111318', fontStyle: 'bold' },
    },
    {
      scope: [
        'keyword.other.clause.plumb',
        'keyword.control.by.plumb',
        'keyword.control.relation.plumb',
        'keyword.operator.wordlike.plumb',
        'keyword.operator.wordlike.logical.plumb',
        'storage.modifier.select-mode.plumb',
        'keyword',
      ],
      settings: { foreground: '#314D6B' },
    },
    {
      scope: [
        'support.function.method.plumb',
        'entity.name.function.method.plumb',
        'support.function.builtin.plumb',
        'support.function',
      ],
      settings: { foreground: '#1F4B6E', fontStyle: 'bold' },
    },
    {
      scope: [
        'keyword.other.unit.plumb',
        'support.type.plumb',
        'support.type.artifact-kind.plumb',
        'support.class.assumption-kind.plumb',
        'entity.name.type.plumb',
        'entity.name.type.class.theory.plumb',
        'entity.other.inherited-class.theory.plumb',
      ],
      settings: { foreground: '#7A5622' },
    },
    {
      scope: [
        'constant.numeric',
        'constant.numeric.decimal.plumb',
        'support.constant.physical.plumb',
        'constant.language.infinity.plumb',
      ],
      settings: { foreground: '#1A544B' },
    },
    {
      scope: ['variable.language.plumb', 'variable.parameter.plumb'],
      settings: { foreground: '#2E3B4E' },
    },
    {
      scope: [
        'entity.name.function.plumb',
        'entity.name.function.claim.plumb',
        'entity.name.function.compare.plumb',
        'entity.name.function.bridge.plumb',
        'entity.name.function.reduction.plumb',
        'entity.name.function.call.plumb',
        'entity.name.function',
      ],
      settings: { foreground: '#14171C' },
    },
    {
      scope: [
        'entity.name.namespace.plumb',
        'entity.name.namespace.module.plumb',
        'entity.name.namespace.scope.plumb',
        'entity.name.tag.arm.plumb',
        'entity.name.tag.conditioning.plumb',
      ],
      settings: { foreground: '#454C57' },
    },
    {
      scope: ['constant.language.verdict.compared.plumb'],
      settings: { foreground: '#1B5E3A', fontStyle: 'bold' },
    },
    {
      scope: ['constant.language.verdict.conflict.plumb'],
      settings: { foreground: '#962B2B', fontStyle: 'bold' },
    },
    {
      scope: [
        'constant.language.verdict.blocked.plumb',
        'constant.language.verdict.systematics-limited.plumb',
        'constant.language.verdict.obligation.plumb',
        'constant.language.verdict.plumb',
        'support.constant.reason.plumb',
      ],
      settings: { foreground: '#8A5218', fontStyle: 'bold' },
    },
    {
      scope: ['string', 'string.quoted.double.plumb'],
      settings: { foreground: '#4B5563' },
    },
    {
      scope: [
        'keyword.operator.assignment.plumb',
        'keyword.operator.arrow.plumb',
        'keyword.operator.arrow.fat.plumb',
        'keyword.operator.comparison.plumb',
        'keyword.operator.comparison.tilde.plumb',
        'keyword.operator.arithmetic.plumb',
        'punctuation',
      ],
      settings: { foreground: '#5A616E' },
    },
    {
      scope: ['support.type.property-name.json'],
      settings: { foreground: '#111318', fontStyle: 'bold' },
    },
  ],
};

/**
 * Matching matte obsidian dark theme for Plumb's TextMate scopes.
 */
export const plumbObsidianTheme: ThemeRegistration = {
  name: 'plumb-obsidian',
  type: 'dark',
  colors: {
    'editor.background': '#14171D',
    'editor.foreground': '#ECEAE3',
  },
  tokenColors: [
    {
      scope: ['comment', 'comment.line.double-dash.plumb', 'punctuation.definition.comment.plumb'],
      settings: { foreground: '#7B8290', fontStyle: 'italic' },
    },
    {
      scope: [
        'storage.type.plumb',
        'storage.type.assumption.plumb',
        'storage.type.artifact.plumb',
        'storage.type.table.plumb',
        'storage.type.convention.plumb',
        'storage.type.observable.plumb',
        'storage.type.role.plumb',
        'storage.type.theory.plumb',
        'storage.type.reduction.plumb',
        'storage.type.bridge.plumb',
        'storage.type.def.plumb',
        'storage.type.condition.plumb',
        'storage.type.claim.plumb',
        'storage.type.compare.plumb',
        'storage.type.scope.plumb',
        'keyword.control.import.plumb',
        'keyword.control.quantifier.plumb',
        'keyword.control',
        'storage.type',
      ],
      settings: { foreground: '#FFFFFF', fontStyle: 'bold' },
    },
    {
      scope: [
        'keyword.other.clause.plumb',
        'keyword.control.by.plumb',
        'keyword.control.relation.plumb',
        'keyword.operator.wordlike.plumb',
        'keyword.operator.wordlike.logical.plumb',
        'storage.modifier.select-mode.plumb',
        'keyword',
      ],
      settings: { foreground: '#93B2D4' },
    },
    {
      scope: [
        'support.function.method.plumb',
        'entity.name.function.method.plumb',
        'support.function.builtin.plumb',
        'support.function',
      ],
      settings: { foreground: '#A6C4E3', fontStyle: 'bold' },
    },
    {
      scope: [
        'keyword.other.unit.plumb',
        'support.type.plumb',
        'support.type.artifact-kind.plumb',
        'support.class.assumption-kind.plumb',
        'entity.name.type.plumb',
        'entity.name.type.class.theory.plumb',
        'entity.other.inherited-class.theory.plumb',
      ],
      settings: { foreground: '#D4AF6A' },
    },
    {
      scope: [
        'constant.numeric',
        'constant.numeric.decimal.plumb',
        'support.constant.physical.plumb',
        'constant.language.infinity.plumb',
      ],
      settings: { foreground: '#82BEB2' },
    },
    {
      scope: ['variable.language.plumb', 'variable.parameter.plumb'],
      settings: { foreground: '#D5D8E0' },
    },
    {
      scope: [
        'entity.name.function.plumb',
        'entity.name.function.claim.plumb',
        'entity.name.function.compare.plumb',
        'entity.name.function.bridge.plumb',
        'entity.name.function.reduction.plumb',
        'entity.name.function.call.plumb',
        'entity.name.function',
      ],
      settings: { foreground: '#F5F4F0' },
    },
    {
      scope: [
        'entity.name.namespace.plumb',
        'entity.name.namespace.module.plumb',
        'entity.name.namespace.scope.plumb',
        'entity.name.tag.arm.plumb',
        'entity.name.tag.conditioning.plumb',
      ],
      settings: { foreground: '#B0B6C2' },
    },
    {
      scope: ['constant.language.verdict.compared.plumb'],
      settings: { foreground: '#76C798', fontStyle: 'bold' },
    },
    {
      scope: ['constant.language.verdict.conflict.plumb'],
      settings: { foreground: '#E58080', fontStyle: 'bold' },
    },
    {
      scope: [
        'constant.language.verdict.blocked.plumb',
        'constant.language.verdict.systematics-limited.plumb',
        'constant.language.verdict.obligation.plumb',
        'constant.language.verdict.plumb',
        'support.constant.reason.plumb',
      ],
      settings: { foreground: '#E0A865', fontStyle: 'bold' },
    },
    {
      scope: ['string', 'string.quoted.double.plumb'],
      settings: { foreground: '#AEB5C2' },
    },
    {
      scope: [
        'keyword.operator.assignment.plumb',
        'keyword.operator.arrow.plumb',
        'keyword.operator.arrow.fat.plumb',
        'keyword.operator.comparison.plumb',
        'keyword.operator.comparison.tilde.plumb',
        'keyword.operator.arithmetic.plumb',
        'punctuation',
      ],
      settings: { foreground: '#8C93A1' },
    },
    {
      scope: ['support.type.property-name.json'],
      settings: { foreground: '#FFFFFF', fontStyle: 'bold' },
    },
  ],
};
