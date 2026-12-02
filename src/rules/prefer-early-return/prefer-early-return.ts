import { AST_NODE_TYPES } from '@typescript-eslint/utils';

import { createRule, isFunctionLike } from '../utils';

import type { TSESTree } from '@typescript-eslint/utils';
import type { ReportFixFunction, RuleContext, SourceCode } from '@typescript-eslint/utils/ts-eslint';

import type { createRuleType } from '../utils';

const isTriggering = (node: TSESTree.Node, maximumStatements: number): node is TSESTree.IfStatement => {
    if (node.type !== AST_NODE_TYPES.IfStatement || node.alternate !== null) return false;

    const { consequent } = node;
    return (
        (consequent.type === AST_NODE_TYPES.ExpressionStatement && maximumStatements === 0) ||
        (consequent.type === AST_NODE_TYPES.BlockStatement && consequent.body.length > maximumStatements)
    );
};

const hasHoistingClash = (sourceCode: Readonly<SourceCode>, node: TSESTree.IfStatement): boolean => {
    const { consequent, test } = node;
    if (consequent.type !== AST_NODE_TYPES.BlockStatement) return false;

    const functionScope = sourceCode.getScope(node);
    const isInTest = ({ range }: TSESTree.Node) => range[0] >= test.range[0] && range[1] <= test.range[1];

    return sourceCode.getScope(consequent).variables.some(({ name }) =>
        functionScope.set.has(name) ||
        functionScope.through.some(({ identifier }) => identifier.name === name && isInTest(identifier)));
};

const makeFixer = (
    context: Readonly<RuleContext<string, ReadonlyArray<unknown>>>,
    parent: TSESTree.IfStatement,
): ReportFixFunction => (fixer) => {
    const { test, consequent } = parent;

    const bodyText = consequent.type === AST_NODE_TYPES.BlockStatement
        ? context.sourceCode.getText(consequent).slice(1, -1).trim()
        : context.sourceCode.getText(consequent);

    const negated = test.type === AST_NODE_TYPES.UnaryExpression && test.operator === '!'
        ? context.sourceCode.getText(test.argument)
        : `!(${context.sourceCode.getText(test)})`;

    return [
        fixer.replaceText(test, negated),
        fixer.replaceText(consequent, 'return;'),
        fixer.insertTextAfter(parent, `\n${bodyText}`),
    ];
};

export type Options = {
    maximumStatements: number;
};

const rulePreferEarlyReturns: createRuleType = createRule({
    name: 'prefer-early-return',
    meta: {
        type: 'problem',
        docs: {
            description: 'Prefer early returns over full-body conditional wrapping in function declarations.',
            recommended: 'stylistic',
            url: 'https://dimensiondev.github.io/eslint-plugin/src/rules/prefer-early-return',
        },
        fixable: 'code',
        schema: [{
            type: 'object',
            properties: {
                maximumStatements: { type: 'integer', minimum: 0 },
            },
            additionalProperties: false,
        }],
        messages: {
            preferEarlyReturn: 'Prefer an early return to a conditionally-wrapped function body.',
        },
        defaultOptions: [{ maximumStatements: 1 }] as [Options],
    },
    create: (context, [{ maximumStatements }]) => ({
        BlockStatement: ({ body, parent }: TSESTree.BlockStatement) => {
            if (!isFunctionLike(parent)) return;

            const statement = body.at(0);
            if (statement === undefined || body.length !== 1 || !isTriggering(statement, maximumStatements)) return;

            context.report({
                node: statement,
                messageId: 'preferEarlyReturn',
                fix: hasHoistingClash(context.sourceCode, statement) ? null : makeFixer(context, statement),
            });
        },
    }),
});

export default rulePreferEarlyReturns;
