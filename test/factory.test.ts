import path from 'node:path';

import { ESLint } from 'eslint';
import { it } from 'vitest';

import { astro, baseline, ignores } from '../src/configs';
import { StylisticConfigDefaults } from '../src/configs/stylistic';
import { moso } from '../src/factory';
import { GLOB_EXCLUDE } from '../src/globs';
import { full, off } from '../src/presets';

import type { Linter } from 'eslint';

import type { OptionsConfig, TypedFlatConfigItem } from '../src/types';

type ConfigPreset = {
    configs: OptionsConfig;
    name: string;
};

const configPresets: ReadonlyArray<ConfigPreset> = [
    {
        configs: {},
        name: 'default',
    },
    {
        configs: off,
        name: 'full-off',
    },
    {
        configs: full,
        name: 'full-on',
    },
    {
        configs: {
            ignores: {
                gitignore: true,
                ignoreTypeScript: true,
                userIgnores: false,
            },
        },
        name: 'ignores',
    },
    {
        configs: {
            lessOpinionated: true,
        },
        name: 'less-opinionated',
    },
    {
        configs: {
            jsdoc: true,
            typescript: false,
            vue: true,
        },
        name: 'js-vue',
    },
    {
        configs: {
            isInEditor: true,
        },
        name: 'is-in-ide',
    },
    {
        configs: {
            astro: true,
            e18e: {
                moduleReplacements: false,
            },
            functional: 'strict',
            ignores: {
                gitignore: false,
                userIgnores: 'custom-ignored/**',
            },
            isInEditor: false,
            jsonc: true,
            nextjs: false,
            react: true,
            security: true,
            stylistic: {
                indent: 'tab',
                quotes: 'backtick',
                semi: false,
            },
            tailwind: true,
            typescript: false,
        },
        name: 'astro-react-strict',
    },
    {
        configs: {
            baseline: 2023,
            functional: true,
            ignores: {
                gitignore: '.gitignore',
                userIgnores: ['custom-ignored/**'],
            },
            isInEditor: true,
            mode: 'library',
            nextjs: true,
            node: {
                strict: true,
            },
            tailwind: {
                config: 'tailwind.config.cjs',
                version: 3,
            },
        },
        name: 'library-mode',
    },
    {
        configs: {
            baseline: 'newly',
            ignores: {
                gitignore: { files: ['.gitignore'], strict: false },
                userIgnores: (builtInGlobs) => [...builtInGlobs, 'fn-ignored/**'],
            },
            isInEditor: false,
            mode: 'application',
            node: {
                files: undefined,
                module: true,
                strict: true,
            },
            typescript: {
                disableTypeAwareRules: true,
            },
        },
        name: 'application-mode',
    },
    {
        configs: {
            baseline: {
                baseline: 'widely',
            },
            functional: {},
            isInEditor: false,
            jsdoc: true,
            jsonc: true,
            mode: 'library',
            node: {
                files: undefined,
                strict: true,
            },
            stylistic: false,
            tailwind: {
                entryPoint: 'src/styles/app.css',
            },
            vue: {
                sfcBlocks: false,
            },
        },
        name: 'stylistic-off',
    },
    {
        configs: {
            astro: {
                a11y: true,
            },
            e18e: true,
            isInEditor: false,
            jsx: {
                a11y: true,
            },
            lessOpinionated: true,
            preact: {
                a11y: true,
                overridesA11y: {
                    'jsx-a11y/no-access-key': 'off',
                },
            },
            react: {
                additionalHooks: '',
            },
            typescript: {
                projectRoot: path.resolve(import.meta.dirname, '..'),
            },
        },
        name: 'less-opinionated-type-aware',
    },
    {
        configs: {
            e18e: {
                moduleReplacements: true,
            },
            isInEditor: false,
            nextjs: {
                rootDir: 'apps/web',
            },
            perfectionist: {
                overrides: {
                    'perfectionist/sort-objects': 'off',
                },
            },
            typescript: {
                unsafe: 'off',
            },
        },
        name: 'overrides-unsafe-rootdir',
    },
    {
        configs: {
            astro: false,
            baseline: true,
            isInEditor: false,
            jsdoc: true,
            mode: 'library',
            nextjs: false,
            react: false,
            svelte: false,
            unicorn: true,
            vue: false,
        },
        name: 'has-dom',
    },
    {
        configs: {
            isInEditor: false,
            svelte: true,
            typescript: true,
        },
        name: 'svelte',
    },
    {
        configs: {
            isInEditor: false,
            lessOpinionated: true,
            stylistic: false,
            svelte: {
                overrides: {
                    'svelte/no-at-html-tags': 'off',
                },
            },
            typescript: false,
        },
        name: 'svelte-js-less-opinionated',
    },
    {
        configs: {
            isInEditor: false,
            preact: true,
            typescript: {
                projectRoot: path.resolve(import.meta.dirname, '..'),
            },
        },
        name: 'preact-type-aware',
    },
    {
        configs: {
            isInEditor: false,
            lessOpinionated: true,
            preact: {
                overrides: {
                    '@eslint-react/no-array-index-key': 'off',
                },
            },
            stylistic: false,
            typescript: false,
        },
        name: 'preact-js-less-opinionated',
    },
];

const ignoreConfigs: ReadonlySet<string> = new Set(['moso/ignores', 'moso/javascript/setup']);

const serializeName = (value: string | Readonly<Linter.Parser | Linter.Processor>): string => (
    typeof value === 'string' ? value : (value.meta?.name ?? 'unknown')
);

const unserializableParserOptions = new Set([
    'parser',
    'projectRoot',
    'projectService',
    'tsconfigRootDir',
]);

const serializeLanguageOptions = (languageOptions: Linter.LanguageOptions): Record<string, unknown> => {
    const {
        globals: _globals,
        parser,
        parserOptions,
        ...rest
    } = languageOptions;

    return {
        ...rest,
        ...(parser !== undefined && { parser: serializeName(parser) }),
        ...(parserOptions !== undefined && {
            parserOptions: Object.fromEntries(
                Object.entries(parserOptions).filter(([key]) =>
                    !unserializableParserOptions.has(key)),
            ),
        }),
    };
};

const serializeConfigPresets = (configs: TypedFlatConfigItem[]): unknown[] => configs.map((config) => {
    if (config.name !== undefined && ignoreConfigs.has(config.name)) return '--ignored--';

    const {
        languageOptions,
        plugins,
        processor,
        rules,
        ...rest
    } = config;

    return {
        ...rest,
        ...(plugins !== undefined && { plugins: Object.keys(plugins) }),
        ...(languageOptions !== undefined && { languageOptions: serializeLanguageOptions(languageOptions) }),
        ...(processor !== undefined && { processor: serializeName(processor) }),
        ...(rules !== undefined && {
            rules: Object.entries(rules).map(([rule, value]) => (value === 'off' || value === 0 ? `- ${rule}` : rule)),
        }),
    };
});

const collectParserOption = (configs: ReadonlyArray<Linter.Config>, key: string): unknown[] =>
    configs.reduce<unknown[]>((mut_values, config) => {
        const parserOptions: unknown = config.languageOptions?.parserOptions;
        if (typeof parserOptions !== 'object' || parserOptions === null) return mut_values;

        for (const [name, value] of Object.entries(parserOptions as Record<string, unknown>))
            if (name === key) mut_values.push(value);

        return mut_values;
    }, []);

it.concurrent.for(configPresets)('factory $name', async ({ configs, name }, { expect }) => {
    const config = await moso(configs);
    await expect(serializeConfigPresets(config))
        .toMatchFileSnapshot(`./__snapshots__/factory/${name}.snap.js`);
});

it.concurrent.for(configPresets)('eslint accepts factory $name', async ({ configs }, { expect }) => {
    const eslint = new ESLint({ overrideConfig: await moso(configs), overrideConfigFile: true });
    await expect(eslint.calculateConfigForFile('scratch.ts')).resolves.not.toThrow();
});

it('lints TypeScript without type information when no `projectRoot` is set', async ({ expect }) => {
    const eslint = new ESLint({ overrideConfig: await moso({ typescript: true }), overrideConfigFile: true });
    const code = 'type Gate = { enabled: boolean; toggle: () => void };\nconst state = { count: 0 };\nstate.count += 1;\nexport type { Gate };\n';

    await expect(eslint.lintText(code, { filePath: 'scratch.ts' })).resolves.toBeDefined();
});

it('parses TypeScript when the user sets `onUnsupportedTypeScriptVersion`', async ({ expect }) => {
    const eslint = new ESLint({
        overrideConfig: await moso({ typescript: { parserOptions: { onUnsupportedTypeScriptVersion: 'ignore' } } }),
        overrideConfigFile: true,
    });

    const [result] = await eslint.lintText('export const count: number = 1;\n', { filePath: 'scratch.ts' });

    expect(result.fatalErrorCount).toBe(0);
});

it.concurrent.for([
    ['TypeScript', true, '<script lang="ts">\n    let { label }: { label: string } = $props();\n\n    let count = $state(0);\n\n    const increment = (): void => {\n        count += 1;\n    };\n</script>\n\n<button type="button" onclick={increment}>{label}: {count}</button>\n'],
    ['JavaScript', false, '<script>\n    export let label;\n\n    let count = 0;\n\n    const increment = () => {\n        count += 1;\n    };\n</script>\n\n<button type="button" on:click={increment}>{label}: {count}</button>\n'],
] as const)('lints idiomatic Svelte components in $lib (%s)', async ([, typescript, code], { expect }) => {
    const eslint = new ESLint({ overrideConfig: await moso({ isInEditor: false, svelte: true, typescript }), overrideConfigFile: true });

    await expect(eslint.isPathIgnored('src/lib/Counter.svelte')).resolves.toBe(false);

    const [result] = await eslint.lintText(code, { filePath: 'src/lib/Counter.svelte' });

    expect(result.messages).toEqual([]);
});

it('parses Svelte rune modules with the Svelte parser when TypeScript is enabled', async ({ expect }) => {
    const eslint = new ESLint({ overrideConfig: await moso({ svelte: true, typescript: true }), overrideConfigFile: true });

    const configs = await Promise.all(['src/lib/counter.svelte.ts', 'src/lib/counter.svelte.js'].map(
        async (filePath) => eslint.calculateConfigForFile(filePath) as Promise<ESLint.CalculatedConfig>,
    ));

    for (const config of configs)
        expect((config.languageOptions.parser as Linter.Parser).meta?.name).toBe('svelte-eslint-parser');
});

it('lets Svelte rune modules use `let` without the `mut_` prefix, while `svelte/prefer-const` still applies', async ({ expect }) => {
    const eslint = new ESLint({
        overrideConfig: await moso({
            functional: 'lite',
            isInEditor: false,
            svelte: true,
            typescript: true,
        }),
        overrideConfigFile: true,
    });

    const counter = 'export const increment = (): number => {\n    let count = $state(0);\n    count += 1;\n    return count;\n};\n';
    const neverReassigned = 'export const read = (): number => {\n    let count = $state(0);\n    return count;\n};\n';

    const [[runes], [unused], [plain]] = await Promise.all([
        eslint.lintText(counter, { filePath: 'src/lib/counter.svelte.ts' }),
        eslint.lintText(neverReassigned, { filePath: 'src/lib/counter.svelte.ts' }),
        eslint.lintText(counter.replace('$state(0)', '0'), { filePath: 'src/counter.ts' }),
    ]);

    expect(runes.messages).toEqual([]);
    expect(unused.messages.map((message) => message.ruleId)).toContain('svelte/prefer-const');
    expect(plain.messages.map((message) => message.ruleId)).toEqual(expect.arrayContaining(['@typescript-eslint/naming-convention', 'functional/no-let']));
});

it('lints idiomatic Preact components, and reports hooks misuse', async ({ expect }) => {
    const eslint = new ESLint({
        overrideConfig: await moso({
            isInEditor: false,
            preact: true,
            typescript: true,
        }),
        overrideConfigFile: true,
    });

    const counter = 'import { useState } from \'preact/hooks\';\n\ntype CounterProps = {\n    readonly label: string;\n};\n\nexport const Counter = ({ label }: CounterProps) => {\n    const [count, setCount] = useState(0);\n\n    return (\n        <button class="counter" style="font-weight: bold" type="button" onClick={ () => setCount(count + 1) }>\n            {label}: {count}\n        </button>\n    );\n};\n';
    const main = 'import { render } from \'preact\';\n\nimport { Counter } from \'./counter\';\n\nrender(<Counter label="Clicks" />, document.body);\n';
    const conditionalHook = counter.replace('    const [count, setCount] = useState(0);\n', '    if (label === \'\') return null;\n\n    const [count, setCount] = useState(0);\n');

    const [[component], [entry], [broken]] = await Promise.all([
        eslint.lintText(counter, { filePath: 'src/counter.tsx' }),
        eslint.lintText(main, { filePath: 'src/main.tsx' }),
        eslint.lintText(conditionalHook, { filePath: 'src/counter.tsx' }),
    ]);

    expect(component.messages).toEqual([]);
    expect(entry.messages).toEqual([]);
    expect(broken.messages.map((message) => message.ruleId)).toContain('react-hooks/rules-of-hooks');
});

it('builds a config when called with no arguments', async ({ expect }) => {
    await expect(moso()).resolves.toSatisfy((configs: Linter.Config[]) => configs.length > 0);
});

it('uses `typescript.projectRoot` as the `tsconfigRootDir`', async ({ expect }) => {
    const configs = await moso({ typescript: { projectRoot: import.meta.dirname } });

    const rootDirs = collectParserOption(configs, 'tsconfigRootDir');

    expect(rootDirs.length).toBeGreaterThan(0);
    expect(new Set(rootDirs)).toEqual(new Set([import.meta.dirname]));
});

it('throws when the global options contain `files`', async ({ expect }) => {
    await expect(moso({ files: ['**/*.ts'] } as never))
        .rejects.toThrow('should not contain the "files" property');
});

it('throws when the global options contain the removed top-level `projectRoot`', async ({ expect }) => {
    await expect(moso({ projectRoot: import.meta.dirname } as never))
        .rejects.toThrow('top-level `projectRoot` option was removed');
});

it('applies the TypeScript test overrides to test files only', async ({ expect }) => {
    const eslint = new ESLint({ overrideConfig: await moso({ typescript: { projectRoot: import.meta.dirname } }), overrideConfigFile: true });

    const [testFile, sourceFile] = await Promise.all(['src/counter.test.ts', 'src/counter.ts'].map(
        async (filePath) => eslint.calculateConfigForFile(filePath) as Promise<ESLint.CalculatedConfig>,
    ));

    expect(testFile.rules?.['@typescript-eslint/no-unsafe-class-instance-assignment']).toEqual([0]);
    expect(sourceFile.rules?.['@typescript-eslint/no-unsafe-class-instance-assignment']).toEqual([2]);

    // `test()` turns functional off; the TypeScript config must not turn it back on
    expect(testFile.rules?.['functional/type-declaration-immutability']?.[0]).toBe(0);
    expect(sourceFile.rules?.['functional/type-declaration-immutability']?.[0]).toBe(2);
});

it('turns off `@eslint-react/set-state-in-effect` with and without type information', async ({ expect }) => {
    const eslint = new ESLint({ overrideConfig: await moso({ react: true, typescript: { projectRoot: import.meta.dirname } }), overrideConfigFile: true });

    const configs = await Promise.all(['src/App.tsx', 'src/App.jsx'].map(
        async (filePath) => eslint.calculateConfigForFile(filePath) as Promise<ESLint.CalculatedConfig>,
    ));

    for (const config of configs)
        expect(config.rules?.['@eslint-react/set-state-in-effect']).toEqual([0]);
});

it('scopes `mode: application` to source files', async ({ expect }) => {
    const eslint = new ESLint({ overrideConfig: await moso({ mode: 'application', typescript: true }), overrideConfigFile: true });

    await expect(eslint.calculateConfigForFile('src/settings.yaml')).resolves.toBeDefined();
});

it('gives the TypeScript project service only to type-aware files', async ({ expect }) => {
    const eslint = new ESLint({ overrideConfig: await moso({ typescript: { projectRoot: import.meta.dirname } }), overrideConfigFile: true });

    const [javascript, typescript] = await Promise.all(['scripts/build.mjs', 'src/counter.ts'].map(
        async (filePath) => eslint.calculateConfigForFile(filePath) as Promise<ESLint.CalculatedConfig>,
    ));

    expect((javascript.languageOptions.parserOptions as Linter.ParserOptions).projectService).toBe(false);
    expect((typescript.languageOptions.parserOptions as Linter.ParserOptions).projectService).toBeTruthy();
});

it.for<[string, { disableTypeAwareRules?: boolean; ignoresTypeAware?: string[] }, string]>([
    ['disableTypeAwareRules', { disableTypeAwareRules: true }, 'src/counter.ts'],
    ['ignoresTypeAware', { ignoresTypeAware: ['**/legacy/**'] }, 'src/legacy/counter.ts'],
])('turns the type-aware layer off with `%s`', async ([, typescript, filePath], { expect }) => {
    const eslint = new ESLint({
        overrideConfig: await moso({ typescript: { projectRoot: import.meta.dirname, ...typescript } }),
        overrideConfigFile: true,
    });

    const config = await (eslint.calculateConfigForFile(filePath) as Promise<ESLint.CalculatedConfig>);

    expect(config.rules?.['@typescript-eslint/no-floating-promises']?.[0] ?? 0).toBe(0);
    expect(config.rules?.['functional/immutable-data']?.[0] ?? 0).toBe(0);
    expect((config.languageOptions.parserOptions as Linter.ParserOptions).projectService).toBe(false);
});

it('lints Astro inline scripts without type information', async ({ expect }) => {
    const eslint = new ESLint({
        overrideConfig: await moso({ astro: true, typescript: { projectRoot: import.meta.dirname } }),
        overrideConfigFile: true,
    });
    const code = '<script is:inline>\n    document.querySelectorAll(\'meta\').forEach((meta) => {\n        meta.content = \'\';\n    });\n</script>\n';

    await expect(eslint.lintText(code, { filePath: 'src/components/BaseHead.astro' })).resolves.toBeDefined();
});

it('keeps `interface` allowed in declaration files', async ({ expect }) => {
    const eslint = new ESLint({ overrideConfig: await moso({ typescript: true }), overrideConfigFile: true });

    const config = await (eslint.calculateConfigForFile('src/vite-env.d.ts') as Promise<ESLint.CalculatedConfig>);

    expect(config.rules?.['@typescript-eslint/consistent-type-definitions']?.[0]).toBe(0);
});

it('leaves the order of package.json `files` alone', async ({ expect }) => {
    const eslint = new ESLint({ fix: true, overrideConfig: await moso({ jsonc: true }), overrideConfigFile: true });
    const code = '{\n    "name": "pkg",\n    "files": [\n        "dist",\n        "!dist/**/*.map"\n    ]\n}\n';

    const [result] = await eslint.lintText(code, { filePath: 'package.json' });

    expect((JSON.parse(result.output ?? code) as { files: string[] }).files).toEqual(['dist', '!dist/**/*.map']);
});

it('throws when `ignores` is given a plain array', async ({ expect }) => {
    await expect(moso({ ignores: ['**/dist'] } as never))
        .rejects.toThrow('`ignores` option takes an object');
});

it('keeps `react.overrides` in type-aware files', async ({ expect }) => {
    const eslint = new ESLint({
        overrideConfig: await moso({
            react: { overrides: { '@eslint-react/no-array-index-key': 'off' } },
            typescript: { projectRoot: import.meta.dirname },
        }),
        overrideConfigFile: true,
    });

    const config = await (eslint.calculateConfigForFile('src/App.tsx') as Promise<ESLint.CalculatedConfig>);

    expect(config.rules?.['@eslint-react/no-array-index-key']?.[0]).toBe(0);
    expect(config.rules?.['@eslint-react/no-leaked-conditional-rendering']?.[0]).toBe(2);
});

it('lets eslint-plugin-n read the Node.js version from the project `engines`', async ({ expect }) => {
    const eslint = new ESLint({ overrideConfig: await moso({ typescript: false }), overrideConfigFile: true });

    const config = await (eslint.calculateConfigForFile('src/server.js') as Promise<ESLint.CalculatedConfig>);

    expect((config.settings as { node?: unknown } | undefined)?.node).toBeUndefined();
});

it('declares the Vitest globals in test files only', async ({ expect }) => {
    const eslint = new ESLint({ overrideConfig: await moso({ typescript: false }), overrideConfigFile: true });

    const [testFile, sourceFile] = await Promise.all(['src/counter.test.js', 'src/counter.js'].map(
        async (filePath) => eslint.calculateConfigForFile(filePath) as Promise<ESLint.CalculatedConfig>,
    ));

    expect(testFile.languageOptions.globals).toHaveProperty('vi');
    expect(sourceFile.languageOptions.globals).not.toHaveProperty('vi');
    expect(testFile.rules?.['vitest/no-focused-tests']?.[0]).toBe(0);
});

it('passes a custom Tailwind v3 config path to the plugin', async ({ expect }) => {
    const configs = await moso({ tailwind: { config: 'configs/tw.config.js' } });

    expect(configs.find((config) => config.name === 'moso/tailwind')?.settings?.['better-tailwindcss'])
        .toEqual({ tailwindConfig: 'configs/tw.config.js' });
});

it('only accepts options in the first argument, not flat-config keys', async ({ expect }) => {
    // @ts-expect-error -- `rules` belongs in a later argument; the first one is options only
    const configs = await moso({ rules: { 'no-console': 'off' } });

    expect(configs.length).toBeGreaterThan(0);
});

it('enables perfectionist given as an object, even with `lessOpinionated`', async ({ expect }) => {
    const configs = await moso({ lessOpinionated: true, perfectionist: { overrides: {} } });

    expect(configs.some((config) => config.name === 'moso/perfectionist')).toBe(true);
});

it.for([
    ['jsx.overridesA11y survives React', { jsx: { a11y: true, overridesA11y: { 'jsx-a11y/alt-text': 'off' } }, react: { a11y: true } }, 'src/App.tsx', 'jsx-a11y/alt-text', 0],
    ['React follows lessOpinionated', { lessOpinionated: true, react: { a11y: true } }, 'src/App.js', 'jsx-a11y/anchor-is-valid', 2],
] as const)('applies one a11y rule set: %s', async ([, options, filePath, rule, severity], { expect }) => {
    const eslint = new ESLint({ overrideConfig: await moso({ ...options, typescript: false }), overrideConfigFile: true });

    const config = await (eslint.calculateConfigForFile(filePath) as Promise<ESLint.CalculatedConfig>);

    expect(config.rules?.[rule]?.[0]).toBe(severity);
});

it('keeps erasable-syntax rules off declaration files', async ({ expect }) => {
    const eslint = new ESLint({ overrideConfig: await moso({ typescript: true }), overrideConfigFile: true });

    const [declaration, source] = await Promise.all(['src/types.d.ts', 'src/counter.ts'].map(
        async (filePath) => eslint.calculateConfigForFile(filePath) as Promise<ESLint.CalculatedConfig>,
    ));

    expect(declaration.rules?.['erasable-syntax-only/enums']).toBeUndefined();
    expect(source.rules?.['erasable-syntax-only/enums']?.[0]).toBe(2);
});

it('drops the Vue spacing wrappers with `stylistic: false`', async ({ expect }) => {
    const eslint = new ESLint({ overrideConfig: await moso({ stylistic: false, vue: true }), overrideConfigFile: true });

    const config = await (eslint.calculateConfigForFile('src/App.vue') as Promise<ESLint.CalculatedConfig>);

    expect(config.rules?.['vue/space-infix-ops']).toBeUndefined();
});

it.for([
    ['by default', false, 2],
    ['not with `lessOpinionated`', true, undefined],
] as const)('enables vue/no-deprecated-html-elements %s', async ([, lessOpinionated, severity], { expect }) => {
    const eslint = new ESLint({ overrideConfig: await moso({ lessOpinionated, typescript: false, vue: true }), overrideConfigFile: true });

    const config = await (eslint.calculateConfigForFile('src/App.vue') as Promise<ESLint.CalculatedConfig>);

    expect(config.rules?.['vue/no-deprecated-html-elements']?.[0]).toBe(severity);
});

it('respects a `functional/no-let` override outside type-aware files', async ({ expect }) => {
    const eslint = new ESLint({
        overrideConfig: await moso({ functional: { overrides: { 'functional/no-let': 'off' } }, typescript: false }),
        overrideConfigFile: true,
    });

    const config = await (eslint.calculateConfigForFile('src/counter.js') as Promise<ESLint.CalculatedConfig>);

    expect(config.rules?.['functional/no-let']?.[0]).toBe(0);
});

it('keeps JavaScript-only rules off data files', async ({ expect }) => {
    const eslint = new ESLint({ overrideConfig: await moso({}), overrideConfigFile: true });

    const [yaml, script] = await Promise.all(['src/settings.yaml', 'src/counter.ts'].map(
        async (filePath) => eslint.calculateConfigForFile(filePath) as Promise<ESLint.CalculatedConfig>,
    ));

    expect(yaml.rules?.['promise/param-names']).toBeUndefined();
    expect(script.rules?.['promise/param-names']?.[0]).toBe(2);
});

it('merges user `projectService` options when `useDefaultDefaultProject` is false', async ({ expect }) => {
    const configs = await moso({
        isInEditor: false,
        typescript: {
            parserOptions: { projectService: { defaultProject: './tsconfig.test.json' } },
            projectRoot: import.meta.dirname,
            useDefaultDefaultProject: false,
        },
    });

    const services = collectParserOption(configs, 'projectService')
        .filter((service) => typeof service === 'object' && service !== null);

    expect(services.length).toBeGreaterThan(0);

    for (const service of services) {
        expect(service).toMatchObject({
            defaultProject: './tsconfig.test.json',
            loadTypeScriptPlugins: false,
        });
        expect(service).not.toHaveProperty('allowDefaultProject');
    }
});

it('disables the project service when `parserOptions.projectService` is false', async ({ expect }) => {
    const configs = await moso({
        typescript: {
            parserOptions: { projectService: false },
            projectRoot: import.meta.dirname,
        },
    });

    const services = collectParserOption(configs, 'projectService');

    expect(services.length).toBeGreaterThan(0);
    expect(services.every((service) => service === false)).toBe(true);
});

it.concurrent.for<[OptionsConfig['security'], string, string]>([
    ['lite', 'warn', 'off'],
    [{}, 'error', 'off'],
    [{ severity: 'strict' }, 'error', 'error'],
])('resolves security %o', async ([security, evalSeverity, injectionSeverity], { expect }) => {
    const configs = await moso({ security });
    const rules = configs.find((config) => config.name === 'moso/security')?.rules;

    expect(rules?.['security/detect-eval-with-expression']).toBe(evalSeverity);
    expect(rules?.['security/detect-object-injection']).toBe(injectionSeverity);
});

it('baseline tolerates omitted type-aware globs in both modes', async ({ expect }) => {
    const untyped = await baseline({
        files: ['**/*.js'],
        typescript: true,
    });

    expect(untyped).toHaveLength(2);
    expect(untyped[1].files).toEqual(['**/*.js']);

    const typed = await baseline({
        files: ['**/*.js'],
        filesTypeAware: ['**/*.ts'],
        projectRoot: import.meta.dirname,
        typescript: true,
    });

    expect(typed).toHaveLength(3);
    expect(typed[2].ignores).toEqual([]);
});

it('baseline skips Web API checks only when `hasDOM` is false', async ({ expect }) => {
    const webApisOf = (config: TypedFlatConfigItem): unknown => {
        const entry = config.rules?.['baseline-js/use-baseline'];
        return Array.isArray(entry) ? (entry[1] as { includeWebApis: unknown }).includeWebApis : undefined;
    };

    const [node, browser] = await Promise.all([
        baseline({
            files: ['**/*.js'],
            hasDOM: false,
            typescript: true,
        }),
        baseline({
            files: ['**/*.js'],
            typescript: true,
        }),
    ]);

    expect(webApisOf(node[1])).toBe(false);
    expect(webApisOf(browser[1])).toEqual({ preset: 'auto' });
});

it('astro enables the JSX accessibility plugin when `a11y` is set', async ({ expect }) => {
    const [strict, recommended] = await Promise.all([
        astro({
            a11y: true,
            files: ['**/*.astro'],
            overridesA11y: { 'jsx-a11y/alt-text': 'off' },
            stylistic: StylisticConfigDefaults,
            typescript: true,
        }),
        astro({
            a11y: true,
            files: ['**/*.astro'],
            lessOpinionated: true,
            stylistic: false,
            typescript: false,
        }),
    ]);

    for (const configs of [strict, recommended]) {
        expect(configs[0].plugins).toHaveProperty('jsx-a11y');
        expect(Object.keys(configs[1].rules ?? {}).some((rule) =>
            rule.startsWith('astro/jsx-a11y/'))).toBe(true);
    }

    expect(strict[1].rules?.['jsx-a11y/alt-text']).toBe('off');
});

it('ignores hands `userIgnores` a copy, so a mutating callback cannot change `GLOB_EXCLUDE`', async ({ expect }) => {
    const before = [...GLOB_EXCLUDE];

    const [globals] = await ignores({
        gitignore: false,
        userIgnores: (mut_builtInGlobs) => {
            mut_builtInGlobs.push('mutated/**');
            return mut_builtInGlobs;
        },
    });

    expect(globals.ignores).toContain('mutated/**');
    expect(GLOB_EXCLUDE).toEqual(before);
});
