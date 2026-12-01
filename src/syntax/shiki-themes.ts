import type { ThemeRegistration } from 'shiki';

interface Palette {
  bg: string;
  ink: string;
  ink2: string;
  keyword: string;
  unit: string;
  op: string;
  comment: string;
  reason: string;
  verdictOk: string;
  verdictConflict: string;
  verdictWarn: string;
}

const DECLARATIONS = [
  'storage.type',
  'storage.type.plumb',
  'storage.type.artifact.plumb',
  'storage.type.assumption.plumb',
  'storage.type.audit.plumb',
  'storage.type.claim.plumb',
  'storage.type.compare.plumb',
  'storage.type.condition.plumb',
  'storage.type.convention.plumb',
  'storage.type.def.plumb',
  'storage.type.observable.plumb',
  'storage.type.predict.plumb',
  'storage.type.role.plumb',
  'storage.type.rule.plumb',
  'storage.type.scope.plumb',
  'storage.type.table.plumb',
  'storage.type.theory.plumb',
  'keyword.control.import.plumb',
  'keyword.control.quantifier.plumb',
  'support.function.method.plumb',
  'entity.name.function.method.plumb',
];

const CLAUSES = [
  'keyword',
  'keyword.control',
  'keyword.other.clause.plumb',
  'keyword.control.by.plumb',
  'keyword.control.from.plumb',
  'keyword.control.relation.plumb',
  'keyword.operator.wordlike.plumb',
  'keyword.operator.wordlike.logical.plumb',
  'storage.modifier.select-mode.plumb',
];

const TYPES_AND_UNITS = [
  'keyword.other.unit.plumb',
  'support.type.plumb',
  'support.type.artifact-kind.plumb',
  'support.class.assumption-kind.plumb',
  'entity.name.type.plumb',
];

const INK = [
  'constant.numeric',
  'constant.numeric.decimal.plumb',
  'support.constant.physical.plumb',
  'constant.language.infinity.plumb',
  'constant.language.placeholder.plumb',
  'constant.character.escape.plumb',
  'entity.name.function',
  'entity.name.function.plumb',
  'entity.name.function.call.plumb',
  'entity.name.function.claim.plumb',
  'entity.name.function.compare.plumb',
  'entity.name.function.predict.plumb',
  'entity.name.function.rule.plumb',
  'entity.name.type.class.theory.plumb',
  'entity.other.inherited-class.theory.plumb',
  'support.function.builtin.plumb',
  'variable.parameter.plumb',
  'variable.language.plumb',
];

const REFERENCES = [
  'entity.name.namespace.plumb',
  'entity.name.namespace.module.plumb',
  'entity.name.namespace.scope.plumb',
  'entity.name.tag.arm.plumb',
  'entity.name.tag.conditioning.plumb',
  'entity.other.attribute-name.column.plumb',
  'variable.other.member.plumb',
  'variable.other.constant.artifact.plumb',
  'variable.other.constant.assumption.plumb',
  'variable.other.constant.bias.plumb',
  'variable.other.constant.convention.plumb',
  'variable.other.constant.nuisance.plumb',
  'variable.other.constant.observable.plumb',
  'variable.other.constant.open.plumb',
  'variable.other.constant.reference.plumb',
  'variable.other.constant.role.plumb',
  'variable.other.constant.table.plumb',
  'string',
  'string.quoted.double.plumb',
  'punctuation.definition.string.begin.plumb',
  'punctuation.definition.string.end.plumb',
];

const OPERATORS = [
  'punctuation',
  'keyword.operator',
  'keyword.operator.arithmetic.plumb',
  'keyword.operator.arrow.plumb',
  'keyword.operator.arrow.fat.plumb',
  'keyword.operator.assignment.plumb',
  'keyword.operator.comparison.plumb',
  'keyword.operator.comparison.tilde.plumb',
  'keyword.operator.plus-minus.plumb',
];

const SHELL_COMMANDS = [
  'entity.name.command',
  'entity.name.function.call.shell',
  'support.function.builtin.shell',
  'support.function.builtin',
];

const SHELL_ARGS = [
  'string.unquoted',
  'string.unquoted.argument.shell',
  'constant.other.option',
  'variable.other',
  'variable.parameter',
  'keyword.operator.pipe.shell',
  'keyword.operator.logical.shell',
];

function inkTheme(name: string, type: 'light' | 'dark', c: Palette): ThemeRegistration {
  return {
    name,
    type,
    colors: {
      'editor.background': c.bg,
      'editor.foreground': c.ink,
    },
    tokenColors: [
      { scope: OPERATORS, settings: { foreground: c.op } },
      { scope: DECLARATIONS, settings: { foreground: c.keyword, fontStyle: 'bold' } },
      { scope: CLAUSES, settings: { foreground: c.keyword, fontStyle: '' } },
      { scope: TYPES_AND_UNITS, settings: { foreground: c.unit, fontStyle: '' } },
      { scope: INK, settings: { foreground: c.ink, fontStyle: '' } },
      { scope: REFERENCES, settings: { foreground: c.ink2, fontStyle: '' } },
      { scope: ['constant.language.verdict.compared.plumb'], settings: { foreground: c.verdictOk, fontStyle: 'bold' } },
      { scope: ['constant.language.verdict.conflict.plumb'], settings: { foreground: c.verdictConflict, fontStyle: 'bold' } },
      {
        scope: [
          'constant.language.verdict.blocked.plumb',
          'constant.language.verdict.systematics-limited.plumb',
          'constant.language.verdict.check.plumb',
          'constant.language.verdict.plumb',
        ],
        settings: { foreground: c.verdictWarn, fontStyle: 'bold' },
      },
      { scope: ['support.constant.reason.plumb'], settings: { foreground: c.reason, fontStyle: 'italic' } },
      { scope: ['support.type.property-name.json'], settings: { foreground: c.keyword, fontStyle: '' } },
      { scope: ['string.quoted.double.json', 'string.quoted.double.toml'], settings: { foreground: c.ink2 } },
      { scope: ['constant.numeric.json', 'constant.language.json'], settings: { foreground: c.ink } },
      { scope: SHELL_COMMANDS, settings: { foreground: c.keyword, fontStyle: '' } },
      { scope: SHELL_ARGS, settings: { foreground: c.ink, fontStyle: '' } },
      {
        scope: [
          'comment',
          'comment.line.double-dash.plumb',
          'punctuation.definition.comment.plumb',
          'comment.line.number-sign.shell',
          'punctuation.definition.comment.shell',
        ],
        settings: { foreground: c.comment, fontStyle: '' },
      },
      { scope: ['invalid', 'invalid.illegal.escape.plumb'], settings: { foreground: c.verdictConflict, fontStyle: 'underline' } },
    ],
  };
}

export const plumbInkLight = inkTheme('plumb-ink-light', 'light', {
  bg: '#f6f6f6',
  ink: '#111111',
  ink2: '#2e2e2e',
  keyword: '#1d4477',
  unit: '#85531a',
  op: '#4a4a4a',
  comment: '#636363',
  reason: '#4f4f4f',
  verdictOk: '#166534',
  verdictConflict: '#9b1c1c',
  verdictWarn: '#8a4b12',
});

export const plumbInkDark = inkTheme('plumb-ink-dark', 'dark', {
  bg: '#121212',
  ink: '#ededed',
  ink2: '#d0d0d0',
  keyword: '#8ab4f8',
  unit: '#c9a36b',
  op: '#9c9c9c',
  comment: '#8f8f8f',
  reason: '#adadad',
  verdictOk: '#6dd49e',
  verdictConflict: '#e8847c',
  verdictWarn: '#deb06b',
});
