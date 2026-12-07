const TEXT_PROPS = new Set(['placeholder', 'aria-label', 'title']);
function relativeFile(context) {
  const filename = String(context.filename ?? context.getFilename()).replace(/\\/g, '/');
  const cwd = String(context.cwd ?? process.cwd())
    .replace(/\\/g, '/')
    .replace(/\/$/, '');
  return filename.startsWith(cwd + '/') ? filename.slice(cwd.length + 1) : filename;
}
function ignorable(value) {
  const text = String(value ?? '').trim();
  return text === '' || /^[\d\s.,;:!?¿¡\-–—·•…'"()[\]{}]+$/u.test(text);
}
const noTypesOutsideCentral = {
  meta: {
    type: 'problem',
    docs: { description: 'Types centralizados' },
    schema: [],
    messages: { forbidden: 'Declara tipos solo en src/types/index.ts o en tests.' },
  },
  create(context) {
    const file = relativeFile(context);
    if (/(?:^|\/)src\/types\/index\.ts$/.test(file) || /\.test\.tsx?$/.test(file)) return {};
    const report = (node) => context.report({ node, messageId: 'forbidden' });
    return { TSTypeAliasDeclaration: report, TSInterfaceDeclaration: report };
  },
};
const noHardcodedUiText = {
  meta: {
    type: 'problem',
    docs: { description: 'Textos visibles centralizados' },
    schema: [],
    messages: {
      jsx: 'Texto de UI literal: usa messages en src/i18n/es.ts.',
      attribute: 'Texto literal en {{name}}: usa messages en src/i18n/es.ts.',
    },
  },
  create(context) {
    const file = relativeFile(context);
    if (!file.startsWith('apps/web/src/features/')) return {};
    return {
      JSXText(node) {
        if (!ignorable(node.value)) context.report({ node, messageId: 'jsx' });
      },
      JSXAttribute(node) {
        const name = node.name?.name;
        if (!TEXT_PROPS.has(name)) return;
        const value = node.value;
        if (value?.type === 'Literal' && typeof value.value === 'string' && !ignorable(value.value))
          context.report({ node: value, messageId: 'attribute', data: { name } });
      },
    };
  },
};
const noBlockJsxHandlers = {
  meta: {
    type: 'problem',
    docs: { description: 'Handlers JSX con nombre' },
    schema: [],
    messages: { block: 'Mueve el bloque del handler JSX a una función con nombre.' },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (!/^on[A-Z]/.test(node.name?.name ?? '')) return;
        const expr = node.value?.type === 'JSXExpressionContainer' ? node.value.expression : null;
        if (
          (expr?.type === 'ArrowFunctionExpression' || expr?.type === 'FunctionExpression') &&
          expr.body?.type === 'BlockStatement'
        )
          context.report({ node: expr, messageId: 'block' });
      },
    };
  },
};
const noPairedAnd = {
  meta: {
    type: 'problem',
    docs: { description: 'Usa ternarios para ramas JSX' },
    schema: [],
    messages: { conditional: 'Usa una expresión ternaria en vez de && para renderizar JSX.' },
  },
  create(context) {
    return {
      JSXExpressionContainer(node) {
        const expr = node.expression;
        if (
          expr?.type === 'LogicalExpression' &&
          expr.operator === '&&' &&
          (expr.right.type === 'JSXElement' || expr.right.type === 'JSXFragment')
        )
          context.report({ node: expr, messageId: 'conditional' });
      },
    };
  },
};
const noTrivialComponent = {
  meta: {
    type: 'problem',
    docs: { description: 'Evita componentes JSX triviales' },
    schema: [],
    messages: { trivial: 'Inlinea este componente estático en su único uso.' },
  },
  create(context) {
    const candidates = [];
    function check(node, name, fn) {
      if (!/^[A-Z]/.test(name) || fn.params.length) return;
      let result = fn.body;
      if (
        result.type === 'BlockStatement' &&
        result.body.length === 1 &&
        result.body[0].type === 'ReturnStatement'
      )
        result = result.body[0].argument;
      if (result?.type !== 'JSXElement') return;
      const attrs = result.openingElement.attributes.every(
        (a) =>
          a.type === 'JSXAttribute' &&
          !/^on[A-Z]/.test(a.name.name) &&
          (!a.value ||
            a.value.type === 'Literal' ||
            (a.value.type === 'JSXExpressionContainer' && a.value.expression.type === 'Literal')),
      );
      const children = result.children.every(
        (child) =>
          child.type === 'JSXText' ||
          (child.type === 'JSXExpressionContainer' && child.expression.type === 'Literal'),
      );
      if (attrs && children) candidates.push(node);
    }
    return {
      FunctionDeclaration(node) {
        if (node.id) check(node, node.id.name, node);
      },
      VariableDeclarator(node) {
        const fn = node.init;
        if (
          node.id.type === 'Identifier' &&
          (fn?.type === 'ArrowFunctionExpression' || fn?.type === 'FunctionExpression')
        )
          check(node, node.id.name, fn);
      },
      'Program:exit'() {
        for (const node of candidates) context.report({ node, messageId: 'trivial' });
      },
    };
  },
};
export const guardrailPlugin = {
  rules: {
    'no-types-outside-central': noTypesOutsideCentral,
    'no-hardcoded-ui-text': noHardcodedUiText,
    'no-block-jsx-handlers': noBlockJsxHandlers,
    'no-paired-and': noPairedAnd,
    'no-trivial-component': noTrivialComponent,
  },
};
