import assert from 'node:assert/strict';
import { GLOB_SCRIPT } from '../globs';
import { loadPackages } from '../tools';
import { memoize } from '../utils';

import type {
    OptionsFunctional,
    OptionsMode,
    OptionsOverrides,
    OptionsTypeScriptParserOptions,
    RequiredOptionsStylistic,
    TypedFlatConfigItem,
} from '../types';

export const functional = async (
    options: Readonly<
        OptionsOverrides &
        Required<
            OptionsFunctional &
            OptionsMode &
            OptionsTypeScriptParserOptions &
            RequiredOptionsStylistic
        >
    >,
): Promise<TypedFlatConfigItem[]> => {
    const {
        filesTypeAware,
        functionalEnforcement,
        ignoreNamePattern,
        ignoresTypeAware,
        mode,
        overrides,
        parserOptions,
        stylistic,
    } = options;

    const isTypeAware = parserOptions.projectService !== false;

    const [functionalPlugin] = await loadPackages(['eslint-plugin-functional']);

    const stylisticEnabled = stylistic !== false;

    const commonRules = {
        'functional/functional-parameters': [
            'error',
            {
                allowRestParameter: true,
                enforceParameterCount: false,
            },
        ],
        'functional/immutable-data': [
            'error',
            {
                ignoreAccessorPattern: ['**.mut_*.**'],
                ignoreClasses: 'fieldsOnly',
                ignoreImmediateMutation: true,
                ignoreNonConstDeclarations: true,
            },
        ],
        'functional/no-let': [
            'error',
            {
                allowInForLoopInit: true,
                ignoreIdentifierPattern: ignoreNamePattern,
            },
        ],
    } as const satisfies TypedFlatConfigItem['rules'];

    const commonStylisticRules = {
        'functional/prefer-property-signatures': stylisticEnabled ? 'error' : 'off',
        'functional/readonly-type': stylisticEnabled ? 'error' : 'off',
    } as const satisfies TypedFlatConfigItem['rules'];

    const typeDeclarationRules = mode === 'library'
        ? {}
        : {
            'functional/type-declaration-immutability': [
                'error',
                {
                    rules: [
                        {
                            identifiers: 'I?Immutable.+',
                            immutability: 'Immutable',
                            comparator: 'AtLeast',
                        },
                        {
                            identifiers: 'I?ReadonlyDeep.+',
                            immutability: 'ReadonlyDeep',
                            comparator: 'AtLeast',
                        },
                        {
                            identifiers: 'I?Readonly.+',
                            immutability: 'ReadonlyShallow',
                            comparator: 'AtLeast',
                            fixer: [
                                {
                                    pattern: '^(Array|Map|Set)<(.+)>$',
                                    replace: 'Readonly$1<$2>',
                                },
                                {
                                    pattern: '^(.+)$',
                                    replace: 'Readonly<$1>',
                                },
                            ],
                        },
                        {
                            identifiers: 'I?Mutable.+',
                            immutability: 'Mutable',
                            comparator: 'AtMost',
                            fixer: [
                                {
                                    pattern: '^Readonly(Array|Map|Set)<(.+)>$',
                                    replace: '$1<$2>',
                                },
                                {
                                    pattern: '^Readonly<(.+)>$',
                                    replace: '$1',
                                },
                            ],
                        },
                    ],
                },
            ],
        } as const satisfies TypedFlatConfigItem['rules'];

    const strictRules = {
        ...(assert.ok(!Array.isArray(functionalPlugin.configs.strict)),
        functionalPlugin.configs.strict.rules),

        'functional/no-conditional-statements': ['error', { ignoreCodePattern: ['import.meta.vitest'] }],

        ...typeDeclarationRules,
        ...commonStylisticRules,
    } as const satisfies TypedFlatConfigItem['rules'];

    const recommendedRules = {
        ...(assert.ok(!Array.isArray(functionalPlugin.configs.recommended)),
        functionalPlugin.configs.recommended.rules),

        ...commonRules,

        'functional/functional-parameters': [
            'error',
            {
                ...commonRules['functional/functional-parameters'][1],
                overrides: [
                    {
                        specifiers: [
                            { from: 'file' },
                        ],
                        options: {
                            enforceParameterCount: {
                                count: 'atLeastOne',
                                ignoreGettersAndSetters: true,
                                ignoreIIFE: true,
                                ignoreLambdaExpression: true,
                            },
                        },
                    },
                ],
            },
        ],
        'functional/no-conditional-statements': [
            'error',
            {
                allowReturningBranches: true,
                ignoreCodePattern: ['import.meta.vitest'],
            },
        ],
        'functional/no-expression-statements': [
            'error',
            {
                ignoreCodePattern: '^assert',
                ignoreSelfReturning: true,
                ignoreVoid: true,
            },
        ],
        'functional/no-return-void': 'off',

        '@typescript-eslint/prefer-readonly-parameter-types': 'off',
        'functional/prefer-immutable-types': 'off',
        'functional/type-declaration-immutability': 'off',
        ...typeDeclarationRules,

        ...commonStylisticRules,
    } as const satisfies TypedFlatConfigItem['rules'];

    const liteRules = {
        ...(assert.ok(!Array.isArray(functionalPlugin.configs.lite)),
        functionalPlugin.configs.lite.rules),

        ...commonRules,

        'functional/no-mixed-types': mode === 'library' ? 'off' : 'error',
        'functional/no-return-void': 'off',

        '@typescript-eslint/prefer-readonly-parameter-types': 'off',
        'functional/prefer-immutable-types': 'off',
        'functional/type-declaration-immutability': 'off',
        ...typeDeclarationRules,

        ...commonStylisticRules,
    } as const satisfies TypedFlatConfigItem['rules'];

    return [
        {
            name: 'moso/functional',
            files: [GLOB_SCRIPT],
            settings: {
                immutability: {
                    overrides: [
                        { type: '^Readonly<.+>$', to: 'ReadonlyShallow' },
                        { type: '^ReadonlyDeep<.+>$', to: 'ReadonlyDeep' },
                        { type: '^Immutable<.+>$', to: 'Immutable' },
                    ],
                },
            },
            plugins: {
                'functional': memoize(functionalPlugin, 'eslint-plugin-functional'),
            },
            rules: {
                ...(assert.ok(!Array.isArray(functionalPlugin.configs.off)),
                functionalPlugin.configs.off.rules),

                ...(functionalEnforcement === 'lite'
                    ? liteRules
                    : functionalEnforcement === 'strict'
                        ? strictRules
                        : recommendedRules),

                ...overrides,
            },
        },
        {
            name: 'moso/functional/disable-type-aware',
            files: [GLOB_SCRIPT],
            ...(isTypeAware && {
                ignores: [...filesTypeAware, ...ignoresTypeAware.map((glob) => `!${glob}`)],
            }),
            rules: {
                ...(assert.ok(!Array.isArray(functionalPlugin.configs.disableTypeChecked)),
                functionalPlugin.configs.disableTypeChecked.rules),
            },
        },
    ];
};
