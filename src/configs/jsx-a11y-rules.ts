import assert from 'node:assert/strict';

import type { Interop } from '../tools';
import type { TypedFlatConfigItem } from '../types';

// Shared by `jsx()`, `react()` and `preact()` so the three copies cannot drift apart (internal: not re-exported)
export const jsxA11yRules = (
    jsxA11yPlugin: Interop<typeof import('eslint-plugin-jsx-a11y')>,
    lessOpinionated: boolean | undefined,
): TypedFlatConfigItem['rules'] => {
    if (lessOpinionated) {
        assert.ok(!Array.isArray(jsxA11yPlugin.flatConfigs.recommended));
        return jsxA11yPlugin.flatConfigs.recommended.rules;
    }

    return {
        // Minimal rules, inspired by SukkaW
        // @see https://github.com/SukkaW/eslint-config-sukka/tree/master/packages/eslint-plugin-react-jsx-a11y
        'jsx-a11y/alt-text': ['warn', { elements: ['img'], img: ['Image'] }],
        'jsx-a11y/aria-props': 'warn',
        'jsx-a11y/aria-proptypes': 'warn',
        'jsx-a11y/aria-role': 'warn',
        'jsx-a11y/aria-unsupported-elements': 'warn',
        'jsx-a11y/iframe-has-title': 'warn',
        'jsx-a11y/no-access-key': 'warn',
        'jsx-a11y/no-static-element-interactions': 'warn',
        'jsx-a11y/role-has-required-aria-props': 'warn',
        'jsx-a11y/role-supports-aria-props': 'warn',
        'jsx-a11y/tabindex-no-positive': 'warn',

        // Opinionated additions
        'jsx-a11y/anchor-ambiguous-text': 'off',
        'jsx-a11y/interactive-supports-focus': [
            'error',
            {
                tabbable: [
                    'button',
                    'checkbox',
                    'link',
                    'progressbar',
                    'searchbox',
                    'slider',
                    'spinbutton',
                    'switch',
                    'textbox',
                ],
            },
        ],
        'jsx-a11y/no-noninteractive-element-interactions': [
            'error',
            {
                body: ['onError', 'onLoad'],
                iframe: ['onError', 'onLoad'],
                img: ['onError', 'onLoad'],
            },
        ],
    };
};
