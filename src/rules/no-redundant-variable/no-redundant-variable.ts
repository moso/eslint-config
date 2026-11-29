import { AST_NODE_TYPES } from '@typescript-eslint/utils';
import { isIdentifier } from '@typescript-eslint/utils/ast-utils';

import {
    createRule,
    isSameIdentifier,
    wrap,
} from '../utils';

import type { TSESTree } from '@typescript-eslint/utils';
import type { ReportFixFunction, SourceCode } from '@typescript-eslint/utils/ts-eslint';

import type { createRuleType } from '../utils';

const isRedundantVariable = (
    node: TSESTree.Node | undefined,
    exit: TSESTree.ReturnStatement
): node is TSESTree.VariableDeclaration =>
    node?.type === AST_NODE_TYPES.VariableDeclaration &&
    node.declarations.length === 1 &&
    node.declarations[0].init !== null &&
    isSameIdentifier(exit.argument, node.declarations[0].id);

const isRedundantVariableFixer = (
    source: Readonly<SourceCode>,
    variable: TSESTree.VariableDeclaration,
    id: TSESTree.BindingName,
    init: TSESTree.Expression,
    exit: TSESTree.ReturnStatement & { argument: TSESTree.Identifier },
): ReportFixFunction => (fixer) => {
    // init moves verbatim: dropping `await` changes timing (`await using` disposal, `finally`).
    const modified = wrap(source.getText(init), (input) => (
        id.typeAnnotation ? `(${input}) as ${source.getText(id.typeAnnotation.typeAnnotation)}` : input
    ));

    return [fixer.remove(variable), fixer.replaceText(exit.argument, modified)];
};

const isReturnStatement = (node: TSESTree.Node): node is TSESTree.ReturnStatement & { argument: TSESTree.Identifier } => (
    node.type === AST_NODE_TYPES.ReturnStatement && isIdentifier(node.argument)
);

// Any other reference (inside init, a closure declared earlier, a hoisted function) would dangle after inlining.
const isOnlyReturned = (
    source: Readonly<SourceCode>,
    declarator: TSESTree.VariableDeclarator,
    exit: TSESTree.ReturnStatement & { argument: TSESTree.Identifier },
): boolean => source.getDeclaredVariables(declarator).every(({ references }) =>
    references.every(({ identifier }) => identifier === declarator.id || identifier === exit.argument));

const ruleNoRedundantVariables: createRuleType = createRule({
    name: 'no-redundant-variable',
    meta: {
        type: 'problem',
        docs: {
            description: 'Disallow redundant variables.',
            recommended: 'stylistic',
            url: 'https://dimensiondev.github.io/eslint-plugin/src/rules/no-redundant-variable',
        },
        fixable: 'code',
        schema: [],
        messages: {
            noRedundantVar: 'Return the value directly instead of assigning it to a redundant variable.',
        },
    },
    create: (context) => ({
        BlockStatement: ({ body }: TSESTree.BlockStatement) => {
            let mut_previous: TSESTree.Statement | undefined;

            for (const statement of body) {
                if (!isReturnStatement(statement)) {
                    mut_previous = statement;
                    continue;
                }

                if (isRedundantVariable(mut_previous, statement)) {
                    const [declarator] = mut_previous.declarations;
                    const { id, init } = declarator;

                    if (init && isOnlyReturned(context.sourceCode, declarator, statement)) {
                        context.report({
                            node: statement,
                            messageId: 'noRedundantVar',
                            fix: isRedundantVariableFixer(context.sourceCode, mut_previous, id, init, statement),
                        });
                    }
                }

                return;
            }
        },
    }),
});

export default ruleNoRedundantVariables;
