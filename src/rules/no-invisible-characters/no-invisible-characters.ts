import { createRule, getFixer, makeProgramListener } from '../utils';

import type { TSESTree } from '@typescript-eslint/utils';

import type { createRuleType } from '../utils';

const combinePattern = (...patterns: ReadonlyArray<RegExp>) => `[${patterns.map((pattern) => pattern.source).join('')}]`;

// Generated using
// https://github.com/hediet/vscode-unicode-data
// https://npm.io/regexgen
// The bidi controls U+061C, U+202A-U+202E and U+2066-U+2069 belong to `no-bidi`, so each character is reported once.
const INVISIBLE_SOURCE = [
    combinePattern(
        /\u{AD}\u{34F}\u{17B4}\u{17B5}\u{FEFF}\u{FFFC}/u,
        /\u{180B}-\u{180E}/u,
        /\u{200B}\u{200C}\u{200E}\u{200F}/u,
        /\u{2060}-\u{2065}\u{206A}-\u{206F}/u,
        /\u{FE00}-\u{FE0D}/u,
        /\u{FFF0}-\u{FFF8}/u,
        /\u{1D173}-\u{1D17A}/u,
        /\u{E0000}-\u{E001F}/u,
        /\u{E0100}-\u{E01EF}/u,
    ),
    // ZWJ, presentation selectors and tags build emoji (👩‍💻 ❤️ 1️⃣ 🏴󠁧󠁢󠁳󠁣󠁴󠁿): report them only outside an emoji sequence.
    // Every lookaround is bounded, so matching stays linear.
    (/(?<![\p{Extended_Pictographic}\p{Emoji_Modifier}]\u{FE0F}?)\u{200D}|\u{200D}(?!\p{Extended_Pictographic})/u).source,
    (/(?<![\p{Extended_Pictographic}#*0-9])[\u{FE0E}\u{FE0F}]/u).source,
    // Subdivision flags are 🏴 + at most 6 tag characters + cancel tag.
    (/(?<!\u{1F3F4}[\u{E0020}-\u{E007E}]{0,6})[\u{E0020}-\u{E007F}]/u).source,
].join('|');

const INVISIBLE_PATTERN = new RegExp(INVISIBLE_SOURCE, 'u');
const INVISIBLE_PATTERN_GLOBAL = new RegExp(INVISIBLE_SOURCE, 'gu');

const ruleNoInvisibleCharacters: createRuleType = createRule({
    name: 'no-invisible-characters',
    meta: {
        type: 'problem',
        docs: {
            description: 'Disallow invisible characters.',
            recommended: 'recommended',
            url: 'https://dimensiondev.github.io/eslint-plugin/src/rules/unicode/no-invisible',
        },
        fixable: 'code',
        schema: [],
        messages: {
            noInvisibleCharacter: 'Illegal character detected.',
        },
    },
    create: (context) => makeProgramListener(INVISIBLE_PATTERN, (node: TSESTree.Token) => {
        context.report({
            node,
            messageId: 'noInvisibleCharacter',
            fix: getFixer(node, INVISIBLE_PATTERN_GLOBAL, context.sourceCode),
        });
    }),
});

export default ruleNoInvisibleCharacters;
