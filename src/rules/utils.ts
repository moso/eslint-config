import { AST_NODE_TYPES, AST_TOKEN_TYPES, ESLintUtils } from '@typescript-eslint/utils';
import { isIdentifier } from '@typescript-eslint/utils/ast-utils';

import type { TSESTree } from '@typescript-eslint/utils';
import type { RuleListener } from '@typescript-eslint/utils/eslint-utils';
import type {
    ReportFixFunction,
    RuleContext,
    RuleMetaData,
    RuleRecommendation,
    SourceCode,
} from '@typescript-eslint/utils/ts-eslint';

/**
 * The shape of a rule module as exported by this plugin,
 * used by the shared test runner to type valid/invalid cases.
 */
export type ExportedRuleModule<TOptions extends ReadonlyArray<unknown> = ReadonlyArray<unknown>, TMessageIDs extends string = string> = {
    create: (context: Readonly<RuleContext<TMessageIDs, TOptions>>) => RuleListener;
    readonly meta: RuleMetaData<TMessageIDs, RuleMeta, TOptions>;
    readonly name: string;
};

/**
 * Every function node `isFunctionLike` accepts.
 */
export type FunctionNode =
    | TSESTree.ArrowFunctionExpression
    | TSESTree.FunctionDeclaration
    | TSESTree.FunctionExpression;

type RuleMeta = {
    recommended?: RuleRecommendation;
};

/**
 * Typed rule factory for every rule in this plugin.
 *
 * Wraps `ESLintUtils.RuleCreator` with the plugin's meta-docs shape,
 * and the rule name doubles as its documentation URL slug.
 */
export const createRule: ReturnType<typeof ESLintUtils.RuleCreator<RuleMeta>> = ESLintUtils.RuleCreator<RuleMeta>((name) => name);

const escapeTail = (match: string): string => {
    const point = match.codePointAt(0);
    return (typeof point === 'number' && point > 65_535)
        ? `u{${(point).toString(16).padStart(4, '0').toUpperCase()}}`
        : `u${(point)?.toString(16).padStart(4, '0').toUpperCase()}`;
};

/**
 * Replace every `pattern` match in `input` with its unicode escape sequence
 * (`\uXXXX` for BMP code points, `\u{XXXXX}` beyond), making invisible or
 * bidirectional characters visible in source and report messages.
 *
 * @param input - The raw text to escape.
 * @param pattern - Which characters to escape; pass a `/g` regex to escape all occurrences.
 * @returns The text with matched characters replaced by their escape sequences.
 */
export const escape = (input: string, pattern: RegExp): string => input.replace(pattern, (match) => `\\${escapeTail(match)}`);

const escapeSource = (input: string, pattern: RegExp): string => input.replace(pattern, (match, ...rest: ReadonlyArray<unknown>) => {
    const before = input.slice(0, rest.findLast((argument): argument is number => typeof argument === 'number'));
    const isEscaped = (before.length - before.replace(/\\+$/u, '').length) % 2 === 1;
    return isEscaped ? escapeTail(match) : `\\${escapeTail(match)}`;
});

const astralPattern = /[\u{10000}-\u{10FFFF}]/u;

const isTaggedQuasi = (token: TSESTree.Token, sourceCode: Readonly<SourceCode>): boolean => {
    const template = sourceCode.getNodeByRangeIndex(token.range[0])?.parent;
    return template?.parent?.type === AST_NODE_TYPES.TaggedTemplateExpression && template.parent.quasi === template;
};

/**
 * Fixer that rewrites `pattern` matches inside a token to a safe,
 * escaped form dispatched on token type:
 * - HTML entities for JSXText
 * - Unicode escapes for RegularExpression, keeping its flags
 * - Unicode escapes for String/Template tokens
 *
 * No fix where escaping would change the runtime value: the quasi of a tagged
 * template (tags read `.raw`), or an astral character in a regex without `u`/`v`.
 *
 * @param token - The offending token to rewrite.
 * @param pattern - Which characters to escape; must be a `/g` regex.
 * @param sourceCode - The source code the token belongs to.
 * @returns A fix function, or `undefined` for tokens that cannot be fixed safely.
 */
export const getFixer = (token: TSESTree.Token, pattern: RegExp, sourceCode: Readonly<SourceCode>): ReportFixFunction | undefined => {
    switch (token.type) {
        case AST_TOKEN_TYPES.JSXText: {
            return (fixer) => {
                const modified = token.value.replace(
                    pattern,
                    (match: string) =>
                        `&#x${(match.codePointAt(0))?.toString(16).padStart(4, '0').toUpperCase()};`,
                );
                return fixer.replaceText(token, modified);
            };
        }
        case AST_TOKEN_TYPES.RegularExpression: {
            const { flags, pattern: source } = token.regex;
            // Adding `u` would change what `.`, `[^…]` and `i` match, and without it `\u{…}` is no escape
            // eslint-disable-next-line baseline-js/use-baseline -- engines.node (>= 22) ships iterator helpers, which unicorn/prefer-iterator-helpers requires
            return (!(/[uv]/u).test(flags) && source.matchAll(pattern).some(([match]) => astralPattern.test(match)))
                ? undefined
                : (fixer) => fixer.replaceText(token, `/${escapeSource(source, pattern)}/${flags}`);
        }
        case AST_TOKEN_TYPES.String:
        case AST_TOKEN_TYPES.Template: {
            if (token.type === AST_TOKEN_TYPES.Template && isTaggedQuasi(token, sourceCode)) return undefined;

            return (fixer) => {
                const prefix = token.value.slice(0, 1);
                const suffix = token.value.slice(-1);
                const modified = escapeSource(token.value.slice(1, -1), pattern);
                return fixer.replaceText(token, `${prefix}${modified}${suffix}`);
            };
        }
        default: {
            return undefined;
        }
    }
};

/**
 * Extract the user-visible text of a token for pattern scanning:
 * string/template contents without quotes, regex pattern source,
 * identifier names or `false` for token types that carry no scannable text.
 */
const getValue = (token: TSESTree.Token): false | string => {
    switch (token.type) {
        case AST_TOKEN_TYPES.Identifier:
        case AST_TOKEN_TYPES.JSXIdentifier:
        case AST_TOKEN_TYPES.JSXText:
        case AST_TOKEN_TYPES.PrivateIdentifier: {
            return token.value;
        }
        case AST_TOKEN_TYPES.RegularExpression: {
            return token.regex.pattern;
        }
        case AST_TOKEN_TYPES.String:
        case AST_TOKEN_TYPES.Template: {
            return token.value.slice(1, -1);
        }
        default: {
            return false;
        }
    }
};

const functionLikeTypes: ReadonlySet<AST_NODE_TYPES> = new Set([
    AST_NODE_TYPES.ArrowFunctionExpression,
    AST_NODE_TYPES.FunctionDeclaration,
    AST_NODE_TYPES.FunctionExpression,
]);

/**
 * Whether `node` is a function declaration, function expression, or arrow function.
 */
export const isFunctionLike = (
    node?: TSESTree.Node | null,
): node is FunctionNode => node !== null && node !== undefined && functionLikeTypes.has(node.type);

/**
 * Whether `node` is an identifier matching `name` given as an exact string,
 * a list of accepted names, or a predicate over the identifier's name.
 */
export const isIdentifierName = (
    node: TSESTree.Node | null | undefined,
    name?: string | ReadonlyArray<string> | ((name: string) => unknown),
): boolean => {
    if (!isIdentifier(node)) return false;
    if (typeof name === 'string') return node.name === name;
    return typeof name === 'function' ? Boolean(name(node.name)) : name?.includes(node.name) ?? false;
};

/**
 * Check if both identifiers have the same name.
 */
export const isSameIdentifier = (a: TSESTree.Node | null | undefined, b: TSESTree.Node | null | undefined): boolean =>
    a?.type === AST_NODE_TYPES.Identifier && b?.type === a.type && a.name === b.name;

/**
 * Whether `node` is an identity function: a single-parameter function that
 * returns its own parameter unchanged, in either expression form (`(x) => x`)
 * or block form (`(x) => { return x }`). Async and generator functions never
 * qualify: they return a promise or an iterator, not the parameter.
 */
export const isIdentifierFunction = (node?: TSESTree.Node): boolean => (
    isFunctionLike(node) &&
    !node.async &&
    !node.generator &&
    node.params.length === 1 &&
    node.params[0].type === AST_NODE_TYPES.Identifier &&
    (
        isSameIdentifier(node.params[0], node.body) ||
        (
            node.body.type === AST_NODE_TYPES.BlockStatement &&
            node.body.body.length === 1 &&
            node.body.body[0].type === AST_NODE_TYPES.ReturnStatement &&
            isSameIdentifier(node.params[0], node.body.body[0].argument)
        )
    )
);

export const isLiteralValue = (node: TSESTree.Node | undefined, value: string | RegExp): boolean => {
    if (node?.type !== AST_NODE_TYPES.Literal) return false;
    return typeof value === 'string' ? node.value === value : typeof node.value === 'string' && value.test(node.value);
};

export const makeProgramListener = (
    pattern: RegExp,
    onReport: (node: TSESTree.Token, kind: string) => void,
): RuleListener => ({
    Program: (program: TSESTree.Program) => {
        const tokens = program.tokens ?? [];
        const comments = program.comments ?? [];

        for (const token of tokens) {
            const value = getValue(token);
            if (value !== false && pattern.test(value)) onReport(token, 'code');
        }

        for (const comment of comments)
            if (pattern.test(comment.value)) onReport(comment, 'comment');
    },
});

/**
 * Apply `callback` to `input` and return the result.
 * Lets a derived value be computed inline where a statement would otherwise be needed.
 */
export const wrap = <T, R = T>(input: T, callback: (input: T) => R): R => callback(input);

/**
 * The widened rule type used to annotate every exported rule. Required by `isolatedDeclarations`.
 * Only widens the exported type, `messageId` and `options` checking inside
 * each `createRule` call is preserved by inference from the argument object.
 */
export type createRuleType = ReturnType<typeof createRule>;
