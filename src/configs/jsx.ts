import { loadPackages } from '../tools';
import { memoize } from '../utils';
import { jsxA11yRules } from './jsx-a11y-rules';

import type {
    OptionsFiles,
    OptionsJSX,
    OptionsLessOpinionated,
    RequiredOptionsStylistic,
    TypedFlatConfigItem,
} from '../types';

export const jsx = async (
    options: Readonly<
        OptionsJSX &
        OptionsLessOpinionated &
        Required<OptionsFiles & RequiredOptionsStylistic>
    >,
): Promise<TypedFlatConfigItem[]> => {
    const {
        a11y,
        files,
        lessOpinionated,
        overrides,
        overridesA11y,
        stylistic,
    } = options;

    const [jsxA11yPlugin] = a11y
        ? await loadPackages(['eslint-plugin-jsx-a11y'])
        : [undefined];

    const stylisticEnabled = stylistic !== false;

    return [
        {
            name: 'moso/jsx/setup',
            plugins: {
                ...(jsxA11yPlugin && { 'jsx-a11y': memoize(jsxA11yPlugin, 'eslint-plugin-jsx-a11y') }),
            },
        },
        {
            name: 'moso/jsx/rules',
            files,
            languageOptions: {
                parserOptions: {
                    ecmaFeatures: { jsx: true },
                },
            },
            rules: {
                ...(stylisticEnabled && {
                    '@stylistic/jsx-curly-spacing': [
                        'error',
                        {
                            'when': 'always',
                            'allowMultiline': false,
                            'children': false,
                            'spacing': {
                                'objectLiterals': 'never',
                            },
                        },
                    ],
                    '@stylistic/jsx-one-expression-per-line': 'off',
                }),

                ...(jsxA11yPlugin && {
                    ...jsxA11yRules(jsxA11yPlugin, lessOpinionated),
                    ...overridesA11y,
                }),

                ...overrides,
            },
        },
    ];
};
