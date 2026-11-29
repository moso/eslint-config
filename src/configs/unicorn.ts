import assert from 'node:assert/strict';

import { loadPackages } from '../tools';
import { memoize } from '../utils';

import type {
    OptionsFiles,
    OptionsHasDOM,
    OptionsLessOpinionated,
    OptionsOverrides,
    TypedFlatConfigItem,
} from '../types';

const DOMRules = [
    'unicorn/better-dom-traversing',
    'unicorn/dom-node-dataset',
    'unicorn/no-blob-to-file',
    'unicorn/no-canvas-to-image',
    'unicorn/no-document-cookie',
    'unicorn/no-incorrect-query-selector',
    'unicorn/no-invalid-remove-event-listener',
    'unicorn/no-selector-as-dom-name',
    'unicorn/no-transition-all',
    'unicorn/no-unsafe-dom-html',
    'unicorn/prefer-add-event-listener',
    'unicorn/prefer-add-event-listener-options',
    'unicorn/prefer-classlist-toggle',
    'unicorn/prefer-dom-node-append',
    'unicorn/prefer-dom-node-html-methods',
    'unicorn/prefer-dom-node-replace-children',
    'unicorn/prefer-dom-node-text-content',
    'unicorn/prefer-keyboard-event-key',
    'unicorn/prefer-modern-dom-apis',
    'unicorn/prefer-observer-apis',
    'unicorn/prefer-path2d',
    'unicorn/prefer-query-selector',
    'unicorn/prefer-scoped-selector',
    'unicorn/require-passive-events',
] as const;

export const unicorn = async (
    options: Readonly<
        OptionsHasDOM &
        OptionsLessOpinionated &
        OptionsOverrides &
        Required<OptionsFiles>
    >,
): Promise<TypedFlatConfigItem[]> => {
    const {
        files,
        hasDOM,
        lessOpinionated,
        overrides,
    } = options;

    const [unicornPlugin] = await loadPackages(['eslint-plugin-unicorn']);

    return [
        {
            name: 'moso/unicorn/setup',
            plugins: {
                'unicorn': memoize(unicornPlugin, 'eslint-plugin-unicorn'),
            },
        },
        {
            name: 'moso/unicorn/rules',
            files,
            rules: {
                // Unopinionated rules for everyone
                ...(assert.ok(!Array.isArray(unicornPlugin.configs.unopinionated)),
                unicornPlugin.configs.unopinionated.rules),

                '@moso/no-unneeded-array-flat-map': 'off', // `unicorn/prefer-array-flat` (both presets) reports the same code

                ...(!lessOpinionated && {
                    // Recommended rules
                    ...(assert.ok(!Array.isArray(unicornPlugin.configs.recommended)),
                    unicornPlugin.configs.recommended.rules),

                    // Opinionated additions
                    'unicorn/custom-error-definition': 'error',
                    'unicorn/iteration-fallback-style': ['error', 'fallback'],
                    'unicorn/no-instanceof-builtins': ['error', { exclude: ['Error'], strategy: 'strict' }], // `Error.isError` needs Node 24.3+
                    'unicorn/no-unsafe-dom-html': 'error',
                    'unicorn/prefer-at': 'error',
                    'unicorn/prefer-short-arrow-method': 'error',
                    // 'unicorn/prefer-temporal': 'error', // Too soon, will be enabled in the future
                    'unicorn/try-complexity': ['error', { max: 3 }],

                    // Opinionated disables
                    'unicorn/consistent-boolean-name': 'off',
                    'unicorn/consistent-class-member-order': 'off', // clashes with perfectionist/sort-classes
                    'unicorn/consistent-compound-words': 'off',
                    'unicorn/consistent-conditional-object-spread': 'off',
                    'unicorn/consistent-export-decorator-position': 'off',
                    'unicorn/default-export-style': 'off',
                    'unicorn/empty-brace-spaces': 'off',
                    'unicorn/expiring-todo-comments': 'off',
                    'unicorn/explicit-length-check': 'off',
                    'unicorn/explicit-timer-delay': 'off',
                    'unicorn/filename-case': 'off',
                    'unicorn/import-style': 'off',
                    'unicorn/isolated-functions': 'off',
                    'unicorn/logical-assignment-operators': 'off',
                    'unicorn/max-nested-calls': 'off',
                    'unicorn/name-replacements': 'off',
                    'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
                    'unicorn/no-array-concat-in-loop': 'off',
                    'unicorn/no-array-fill-with-reference-type': 'off',
                    'unicorn/no-array-reduce': 'off', // Clashes with @moso/prefer-reduce-over-chaining
                    'unicorn/no-array-sort': 'off',
                    'unicorn/no-array-sort-for-min-max': 'off',
                    'unicorn/no-array-splice': 'off',
                    'unicorn/no-break-in-nested-loop': 'off',
                    'unicorn/no-chained-comparison': 'off',
                    'unicorn/no-empty-file': 'off',
                    'unicorn/no-error-property-assignment': 'off',
                    'unicorn/no-exports-in-scripts': 'off',
                    'unicorn/no-for-each': 'off',
                    'unicorn/no-invalid-well-known-symbol-methods': 'off',
                    'unicorn/no-late-current-target-access': 'off',
                    'unicorn/no-late-event-control': 'off',
                    'unicorn/no-leading-empty-lines': 'off',
                    'unicorn/no-lonely-if': 'off',
                    'unicorn/no-mismatched-map-key': 'off',
                    'unicorn/no-named-default': 'off',
                    'unicorn/no-nested-ternary': 'off',
                    'unicorn/no-non-function-verb-prefix': 'off',
                    'unicorn/no-nonstandard-builtin-properties': 'off',
                    'unicorn/no-null': 'off',
                    'unicorn/no-process-exit': 'off',
                    'unicorn/no-shorthand-property-overrides': 'off', // Transpiling with LightningCSS can trigger false positivies
                    'unicorn/no-unnecessary-array-flat-map': 'off', // Clashes with @moso/no-unnecessary-array-flat-map
                    'unicorn/no-unsafe-string-replacement': 'off',
                    'unicorn/no-useless-boolean-cast': 'off',
                    'unicorn/no-useless-else': 'off',
                    'unicorn/no-useless-iterator-to-array': 'off',
                    'unicorn/no-useless-undefined': 'off',
                    'unicorn/operator-assignment': 'off',
                    'unicorn/prefer-array-from-async': 'off',
                    'unicorn/prefer-array-slice': 'off',
                    'unicorn/prefer-dom-node-remove': 'off',
                    'unicorn/prefer-early-return': 'off', // Clashes with @moso/prefer-early-return
                    'unicorn/prefer-flat-math-min-max': 'off',
                    'unicorn/prefer-get-or-insert-computed': 'off',
                    'unicorn/prefer-global-number-constants': 'off',
                    'unicorn/prefer-global-this': 'off',
                    'unicorn/prefer-https': 'off',
                    'unicorn/prefer-identifier-import-export-specifiers': 'off',
                    'unicorn/prefer-location-assign': 'off',
                    'unicorn/prefer-map-from-entries': 'off',
                    'unicorn/prefer-negative-index': 'off',
                    'unicorn/prefer-number-is-safe-integer': 'off',
                    'unicorn/prefer-promise-try': 'off',
                    'unicorn/prefer-promise-with-resolvers': 'off',
                    'unicorn/prefer-prototype-methods': 'off',
                    'unicorn/prefer-short-escape-sequences': 'off',
                    'unicorn/prefer-single-replace': 'off',
                    'unicorn/prefer-split-limit': 'off',
                    'unicorn/prefer-string-raw': 'off',
                    'unicorn/prefer-string-repeat': 'off',
                    'unicorn/prefer-toggle-attribute': 'off',
                    'unicorn/prefer-top-level-await': 'off', // Clashes with @moso/no-top-level-await
                    'unicorn/prefer-type-literal-last': 'off',
                    'unicorn/prefer-while-loop-condition': 'off', // Oh hell nah
                    'unicorn/relative-url-style': 'off',
                    'unicorn/require-array-sort-compare': 'off',
                    'unicorn/require-css-escape': 'off',
                    'unicorn/require-module-attributes': 'off',
                    'unicorn/require-module-specifiers': 'off',
                    'unicorn/single-line-block-comment-style': 'off',
                }),

                ...(hasDOM === false && {
                    ...Object.fromEntries(DOMRules.map((rule) => [rule, 'off'])),
                }),

                ...overrides,
            },
        },
    ];
};
