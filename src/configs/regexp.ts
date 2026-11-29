import assert from 'node:assert/strict';
import { GLOB_SCRIPT } from '../globs';
import { loadPackages } from '../tools';
import { memoize } from '../utils';

import type { OptionsOverrides, TypedFlatConfigItem } from '../types';

export const regexp = async (options: Readonly<OptionsOverrides>): Promise<TypedFlatConfigItem[]> => {
    const { overrides } = options;

    const [regexpPlugin] = await loadPackages(['eslint-plugin-regexp']);

    return [
        {
            name: 'moso/regexp',
            files: [GLOB_SCRIPT],
            plugins: {
                'regexp': memoize(regexpPlugin, 'eslint-plugin-regexp'),
            },
            rules: {
                ...(assert.ok(!Array.isArray(regexpPlugin.configs['flat/recommended'])),
                regexpPlugin.configs['flat/recommended'].rules),

                // Accept Annex B
                'regexp/strict': 'off',

                ...overrides,
            },
        },
    ];
};
