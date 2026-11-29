import { FlatConfigComposer } from 'eslint-flat-config-utils';
import { getPackageInfo, isPackageExists } from 'local-pkg';
import {
    astro,
    baseline,
    comments,
    disables,
    e18e,
    functional,
    ignores,
    imports,
    javascript,
    jsdoc,
    jsonc,
    jsx,
    nextjs,
    node,
    perfectionist,
    preact,
    promise,
    react,
    regexp,
    security,
    sortPackageJson,
    sortTsconfig,
    stylistic,
    svelte,
    tailwind,
    test,
    toml,
    typescript,
    unicorn,
    vue,
    yaml,
} from './configs';
import { StylisticConfigDefaults } from './configs/stylistic';
import {
    GLOB_ASTRO,
    GLOB_ASTRO_TS,
    GLOB_DTS,
    GLOB_JS,
    GLOB_JSON,
    GLOB_JSON5,
    GLOB_JSONC,
    GLOB_JSX,
    GLOB_MARKDOWN,
    GLOB_ROOT_JS,
    GLOB_ROOT_JSX,
    GLOB_SRC,
    GLOB_SVELTE,
    GLOB_TESTS,
    GLOB_TOML,
    GLOB_TS,
    GLOB_TSX,
    GLOB_VUE,
    GLOB_YAML,
} from './globs';
import {
    checkFilePath,
    getOverrides,
    isInEditorEnv,
    resolveSubOptions,
} from './utils';

import type { Linter } from 'eslint';

import type {
    Awaitable,
    ConfigNames,
    OptionsConfig,
    OptionsProjectRoot,
    OptionsTailwind,
    OptionsTypeScriptParserOptions,
    ProjectMode,
    RequiredOptionsTailwind,
    TypedFlatConfigItem,
} from './types';

const AstroPackages = [
    'astro',
    '@astrojs/preact',
    '@astrojs/react',
    '@astrojs/vue',
];

const NextJSPackages = ['next'];

const PreactPackages = ['@astrojs/preact', 'preact'];

const ReactPackages = [
    '@astrojs/react',
    'gatsby',
    'next',
    'nextra',
    'react',
    'remix',
];

const SveltePackages = ['@sveltejs/kit', 'svelte'];

const VuePackages = [
    '@astrojs/vue',
    'nuxt',
    'vitepress',
    'vue',
];

/**
 * Construct an array of ESLint flat config items.
 *
 * @param options - Options for generating the ESLint configurations.
 * @param userConfigs - User configurations to be merged with the generated configurations.
 * @returns The merged ESLint configurations.
 */
export async function moso(
    options: OptionsConfig = {},
    ...userConfigs: ReadonlyArray<Awaitable<Linter.Config[] | TypedFlatConfigItem | TypedFlatConfigItem[]>>
): Promise<Linter.Config[]> {
    const {
        componentExts: componentExtsOption = [],
        isInEditor = isInEditorEnv(),
        jsdoc: jsdocOptions = false,
        jsonc: jsoncOptions = false,
        jsx: jsxOptions = true,
    } = options;

    if ('files' in options)
        throw new Error('[@moso/eslint-config] The first argument should not contain the "files" property as the options are supposed to be global. Place it in the second or later config instead.');

    // Removed in v3.7.0; fail loudly instead of silently dropping type-aware linting
    if ('projectRoot' in options)
        throw new Error('[@moso/eslint-config] The top-level `projectRoot` option was removed. Move it inside the `typescript` options instead: `typescript: { projectRoot: import.meta.dirname }`.');

    if (Array.isArray(options.ignores))
        throw new TypeError('[@moso/eslint-config] The `ignores` option takes an object: `ignores: { userIgnores: [\'**/dist\'] }`.');

    const mut_packageExistsCache = new Map<string, boolean>();
    const packageExists = (name: string): boolean => {
        const cached = mut_packageExistsCache.get(name);
        if (cached !== undefined) return cached;

        const found = isPackageExists(name);
        mut_packageExistsCache.set(name, found);
        return found;
    };

    const anyPackageExists = (names: ReadonlyArray<string>): boolean => names.some((x) => packageExists(x));

    // TypeScript 7.0 does not ship with a programmatic API.
    // 7.1 will supposedly ship a new, different one, so @typescript-eslint currently cannot run against it.
    // Microsoft's supported setup is aliasing the `typescript` specifier to the 6.x compatibility package.
    // With the alias in place the resolved version reads 6.x and this gate passes
    const typescriptRequested = options.typescript ?? packageExists('typescript');
    const typescriptPackage = typescriptRequested === false ? undefined : await getPackageInfo('typescript');
    const typescriptVersion = typescriptPackage?.version;

    const typescriptUnsupported = typescriptVersion !== undefined && Number(typescriptVersion.split('.')[0]) >= 7;

    if (typescriptUnsupported) {
        const message = `[@moso/eslint-config] TypeScript ${typescriptVersion} was detected, but TypeScript 7 does not ship a programmatic API, so @typescript-eslint (and therefore all TypeScript linting) cannot run against it.\n\nInstall the TypeScript 6 compatibility package side-by-side via an npm alias:\n\n    npm install -D typescript@npm:@typescript/typescript6\n\nOptionally keep TypeScript 7's own tsc available as "@typescript/native": "npm:typescript@^7.0.2".\nSee https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6.0`;
        if (options.typescript !== undefined) throw new Error(message);
        console.warn(message);
    }

    const typescriptOptions = !typescriptUnsupported && typescriptRequested;

    const astroOptions = options.astro ?? anyPackageExists(AstroPackages);
    const nextjsOptions = options.nextjs ?? anyPackageExists(NextJSPackages);
    const preactOptions = options.preact ?? anyPackageExists(PreactPackages);
    const reactOptions = options.react ?? anyPackageExists(ReactPackages);
    const svelteOptions = options.svelte ?? anyPackageExists(SveltePackages);
    const tailwindOptions = options.tailwind ?? packageExists('tailwindcss');
    const vueOptions = options.vue ?? anyPackageExists(VuePackages);

    const componentExts = vueOptions === false ? [...componentExtsOption] : [...new Set([...componentExtsOption, 'vue'])];

    const baselineOptions = options.baseline !== false && (
        typeof options.baseline === 'object'
            ? options.baseline
            : (typeof options.baseline === 'string' || typeof options.baseline === 'number')
                ? { baseline: options.baseline }
                : {}
    );

    const e18eOptions = options.e18e !== false && (
        typeof options.e18e === 'object'
            ? options.e18e
            : (options.e18e === true || options.lessOpinionated !== true) && {}
    );

    const functionalEnforcement = typeof options.functional === 'string'
        ? options.functional
        : typeof options.functional === 'object'
            ? (options.functional.functionalEnforcement ?? 'lite')
            : options.functional
                ? 'recommended'
                : (options.functional === false || options.lessOpinionated === true)
                    ? 'none'
                    : 'lite';

    const hasTypeScript = Boolean(typescriptOptions);

    const hasDOM = options.mode !== 'library' ||
        Boolean(astroOptions) ||
        Boolean(nextjsOptions) ||
        Boolean(preactOptions) ||
        Boolean(reactOptions) ||
        Boolean(svelteOptions) ||
        Boolean(vueOptions);

    const modeOptions: ProjectMode = options.mode ?? 'none';

    // An explicit setting (`true` or an object) wins over `lessOpinionated`, like `e18e` and `functional`
    const perfectionistOptions = options.perfectionist === undefined
        ? options.lessOpinionated !== true
        : options.perfectionist !== false;

    const securityOptions = typeof options.security === 'string'
        ? options.security
        : typeof options.security === 'object'
            ? (options.security.severity ?? 'moderate')
            : options.security === false
                ? 'none'
                : 'moderate';

    const stylisticOptions = options.stylistic !== false && {
        ...StylisticConfigDefaults,
        jsx: jsxOptions !== false,
        ...(typeof options.stylistic === 'object' && options.stylistic),
    };

    const {
        disableTypeAwareRules,
        filesTypeAware,
        ignoresTypeAware,
        parserOptions,
        projectRoot: typescriptProjectRoot,
        unsafe: typescriptUnsafe = 'warn',
        useDefaultDefaultProject,
        ...typescriptSubOptions
    } = resolveSubOptions(options, 'typescript');

    const projectRootOptions: OptionsProjectRoot['projectRoot'] = typeof typescriptProjectRoot === 'string'
        ? checkFilePath(typescriptProjectRoot)
        : undefined;

    const projectServiceUserConfig = {
        defaultProject: './tsconfig.json',
        loadTypeScriptPlugins: isInEditor,
        ...((typeof parserOptions?.projectService === 'object') && parserOptions.projectService),
    };

    const defaultFilesTypesAware = [GLOB_DTS, GLOB_TS, GLOB_TSX];

    const typescriptConfigOptions: Required<OptionsTypeScriptParserOptions> = {
        ...typescriptSubOptions,
        filesTypeAware: filesTypeAware ?? defaultFilesTypesAware,
        ignoresTypeAware: ignoresTypeAware ?? [GLOB_ASTRO_TS, `${GLOB_MARKDOWN}/**`],
        parserOptions: {
            tsconfigRootDir: projectRootOptions,
            ...parserOptions,
            // `false` turns every config's type-aware layer off (`isTypeAware` checks it)
            projectService: projectRootOptions !== undefined && parserOptions?.projectService !== false && disableTypeAwareRules !== true && (
                useDefaultDefaultProject === false
                    ? projectServiceUserConfig
                    : {
                        allowDefaultProject: [
                            GLOB_ROOT_JS,
                            GLOB_ROOT_JSX,
                        ],
                        ...projectServiceUserConfig,
                    }
            ),
        },
    };

    const functionalConfigOptions = {
        functionalEnforcement,
        ignoreNamePattern: ['^[mM]ut_'],
        ...resolveSubOptions(options, 'functional'),
    };

    const mut_configs: Array<Awaitable<TypedFlatConfigItem[]>> = [];

    if (options.comments !== false) {
        mut_configs.push(
            comments({
                overrides: getOverrides(options, 'comments'),
            }),
        );
    }

    if (options.ignores !== false) {
        mut_configs.push(
            ignores(resolveSubOptions(options, 'ignores')),
        );
    }

    if (options.imports !== false) {
        mut_configs.push(
            imports({
                ...typescriptConfigOptions,
                files: [GLOB_DTS, GLOB_TS, GLOB_TSX],
                overrides: getOverrides(options, 'imports'),
                stylistic: stylisticOptions,
                typescript: hasTypeScript,
            }),
        );
    }

    if (securityOptions !== 'none') {
        mut_configs.push(
            security({
                ...resolveSubOptions(options, 'security'),
                overrides: getOverrides(options, 'security'),
                severity: securityOptions,
            }),
        );
    }

    mut_configs.push(
        javascript({
            ...functionalConfigOptions,
            isInEditor,
            lessOpinionated: options.lessOpinionated,
            perfectionist: perfectionistOptions,
            overrides: getOverrides(options, 'javascript'),
        }),
    );

    if (options.node !== false) {
        mut_configs.push(
            node({
                files: [GLOB_SRC],
                hasReact: Boolean(reactOptions) || Boolean(preactOptions),
                lessOpinionated: options.lessOpinionated,
                overrides: getOverrides(options, 'node'),
                typescript: hasTypeScript,
                ...resolveSubOptions(options, 'node'),
            }),
        );
    }

    if (options.promise !== false) {
        mut_configs.push(
            promise({
                lessOpinionated: options.lessOpinionated,
                overrides: getOverrides(options, 'promise'),
                typescript: hasTypeScript,
            }),
        );
    }

    if (options.regexp !== false) {
        mut_configs.push(
            regexp({
                overrides: getOverrides(options, 'regexp'),
            }),
        );
    }

    if (options.unicorn !== false) {
        mut_configs.push(
            unicorn({
                files: [GLOB_SRC],
                hasDOM,
                lessOpinionated: options.lessOpinionated,
                overrides: getOverrides(options, 'unicorn'),
            }),
        );
    }

    if (stylisticOptions !== false) {
        mut_configs.push(
            stylistic({
                ...stylisticOptions,
                lessOpinionated: options.lessOpinionated,
                overrides: getOverrides(options, 'stylistic'),
                typescript: hasTypeScript,
            }),
        );
    }

    if (baselineOptions !== false) {
        mut_configs.push(
            baseline({
                ...baselineOptions,
                ...typescriptConfigOptions,
                files: [
                    GLOB_JS,
                    GLOB_JSX,
                    ...(astroOptions === false ? [] : [GLOB_ASTRO]),
                ],
                filesTypeAware: [GLOB_TS, GLOB_TSX],
                hasDOM,
                overrides: getOverrides(options, 'baseline'),
                projectRoot: projectRootOptions,
                typescript: hasTypeScript,
            }),
        );
    }

    if (astroOptions !== false) {
        mut_configs.push(
            astro({
                ...typescriptConfigOptions,
                files: [GLOB_ASTRO],
                lessOpinionated: options.lessOpinionated,
                overrides: getOverrides(options, 'astro'),
                stylistic: stylisticOptions,
                typescript: hasTypeScript,
                ...resolveSubOptions(options, 'astro'),
            }),
        );
    }

    if (e18eOptions !== false) {
        mut_configs.push(
            e18e({
                ...e18eOptions,
                isInEditor,
                lessOpinionated: options.lessOpinionated,
                mode: modeOptions,
                overrides: getOverrides(options, 'e18e'),
            })
        );
    }

    if (functionalEnforcement !== 'none') {
        mut_configs.push(
            functional({
                ...functionalConfigOptions,
                ...typescriptConfigOptions,
                mode: modeOptions,
                overrides: getOverrides(options, 'functional'),
                stylistic: stylisticOptions,
            }),
        );
    }

    if (jsdocOptions !== false) {
        mut_configs.push(
            jsdoc({
                files: [GLOB_SRC],
                lessOpinionated: options.lessOpinionated,
                overrides: getOverrides(options, 'jsdoc'),
                stylistic: stylisticOptions,
                typescript: hasTypeScript,
                ...resolveSubOptions(options, 'jsdoc'),
            }),
        );
    }

    if (jsoncOptions !== false) {
        mut_configs.push(
            jsonc({
                files: [GLOB_JSON, GLOB_JSON5, GLOB_JSONC],
                overrides: getOverrides(options, 'jsonc'),
                stylistic: stylisticOptions,
            }),
            sortPackageJson(),
            sortTsconfig(),
        );
    }

    // `jsx.overridesA11y` also applies to the a11y rules React and Preact add for their files
    const jsxOverridesA11y = resolveSubOptions(options, 'jsx').overridesA11y;

    if (jsxOptions !== false) {
        mut_configs.push(
            jsx({
                files: [GLOB_JSX, GLOB_TSX],
                lessOpinionated: options.lessOpinionated,
                overrides: getOverrides(options, 'jsx'),
                stylistic: stylisticOptions,
                ...resolveSubOptions(options, 'jsx'),
            }),
        );
    }

    if (nextjsOptions !== false) {
        mut_configs.push(
            nextjs({
                files: [GLOB_SRC],
                mode: modeOptions,
                overrides: getOverrides(options, 'nextjs'),
                ...resolveSubOptions(options, 'nextjs'),
            }),
        );
    }

    if (perfectionistOptions) {
        mut_configs.push(
            perfectionist({
                overrides: getOverrides(options, 'perfectionist'),
            }),
        );
    }

    if (preactOptions !== false) {
        mut_configs.push(
            preact({
                ...typescriptConfigOptions,
                files: [GLOB_SRC],
                lessOpinionated: options.lessOpinionated,
                projectRoot: projectRootOptions,
                overrides: getOverrides(options, 'preact'),
                stylistic: stylisticOptions,
                typescript: hasTypeScript,
                ...resolveSubOptions(options, 'preact'),
                overridesA11y: { ...jsxOverridesA11y, ...resolveSubOptions(options, 'preact').overridesA11y },
            }),
        );
    }

    if (reactOptions !== false) {
        mut_configs.push(
            react({
                ...typescriptConfigOptions,
                files: [GLOB_SRC],
                lessOpinionated: options.lessOpinionated,
                nextjs: Boolean(nextjsOptions),
                projectRoot: projectRootOptions,
                overrides: getOverrides(options, 'react'),
                stylistic: stylisticOptions,
                typescript: hasTypeScript,
                ...resolveSubOptions(options, 'react'),
                overridesA11y: { ...jsxOverridesA11y, ...resolveSubOptions(options, 'react').overridesA11y },
            }),
        );
    }

    if (options.test !== false) {
        mut_configs.push(
            test({
                ...functionalConfigOptions,
                files: GLOB_TESTS,
                isInEditor,
                overrides: getOverrides(options, 'test'),
            }),
        );
    }

    if (options.toml !== false) {
        mut_configs.push(
            toml({
                files: [GLOB_TOML],
                overrides: getOverrides(options, 'toml'),
                stylistic: stylisticOptions,
            }),
        );
    }

    if (typescriptOptions !== false) {
        mut_configs.push(
            typescript({
                ...functionalConfigOptions,
                ...typescriptConfigOptions,
                componentExts,
                files: [GLOB_SRC, ...componentExts.map((ext) => `**/*.${ext}`)],
                hasSvelte: Boolean(svelteOptions),
                lessOpinionated: options.lessOpinionated,
                mode: modeOptions,
                overrides: getOverrides(options, 'typescript'),
                projectRoot: projectRootOptions,
                stylistic: stylisticOptions,
                unsafe: typescriptUnsafe,
            }),
        );
    }

    if (svelteOptions !== false) {
        mut_configs.push(
            svelte({
                ...typescriptConfigOptions,
                files: [GLOB_SVELTE],
                lessOpinionated: options.lessOpinionated,
                overrides: getOverrides(options, 'svelte'),
                stylistic: stylisticOptions,
                typescript: hasTypeScript,
                ...resolveSubOptions(options, 'svelte'),
            }),
        );
    }

    if (vueOptions !== false) {
        mut_configs.push(
            vue({
                ...typescriptConfigOptions,
                files: [GLOB_VUE],
                overrides: getOverrides(options, 'vue'),
                sfcBlocks: true,
                stylistic: stylisticOptions,
                typescript: hasTypeScript,
                ...resolveSubOptions(options, 'vue'),
            }),
        );
    }

    if (tailwindOptions !== false) {
        const resolvedTailwind: OptionsTailwind = tailwindOptions === true ? {} : tailwindOptions;
        const tailwindConfigOptions: Omit<RequiredOptionsTailwind, 'overrides'> = 'entryPoint' in resolvedTailwind
            ? {
                config: undefined,
                entryPoint: resolvedTailwind.entryPoint,
                version: resolvedTailwind.version ?? 4,
            }
            : {
                config: resolvedTailwind.config, // undefined lets the plugin find the config itself
                entryPoint: undefined,
                version: resolvedTailwind.version ?? 3,
            };

        mut_configs.push(
            tailwind({
                ...tailwindConfigOptions,
                overrides: getOverrides(options, 'tailwind'),
                stylistic: stylisticOptions,
            }),
        );
    }

    if (options.yaml !== false) {
        mut_configs.push(
            yaml({
                files: [GLOB_YAML],
                overrides: getOverrides(options, 'yaml'),
                stylistic: stylisticOptions,
            }),
        );
    }

    mut_configs.push(disables(functionalEnforcement !== 'none'));

    let mut_composer = new FlatConfigComposer<TypedFlatConfigItem, ConfigNames>().append(...mut_configs, ...userConfigs);

    if (isInEditor) {
        mut_composer = mut_composer.disableRulesFix([
            'unused-imports/no-unused-imports',
            'no-only-tests/no-only-tests',
            'prefer-const',
            'svelte/prefer-const',
        ], {
            // eslint-disable-next-line @typescript-eslint/no-deprecated, unicorn/prefer-await -- ESLint 9+ deprecates builtinRules without offering a runtime replacement
            builtinRules: async () => import('eslint/use-at-your-own-risk').then((r) => r.builtinRules),
        });
    }

    return mut_composer.toConfigs();
};
