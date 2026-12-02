# @moso/eslint-config

[![npm](https://img.shields.io/npm/v/@moso/eslint-config.svg?label=npm)](https://npmx.dev/package/@moso/eslint-config)
[![coverage](https://img.shields.io/codecov/c/github/moso/eslint-config.svg?label=Coverage)](https://codecov.io/gh/moso/eslint-config)
[![license](https://img.shields.io/github/license/moso/eslint-config.svg?label=License)](https://github.com/moso/eslint-config/blob/main/LICENSE)

Flat ESLint config for JavaScript, TypeScript, Vue, React, and more.

## Features

- [ESLint Flat config](https://eslint.org/docs/latest/use/configure/configuration-files-new) with reasonable but opinionated defaults
- [Stylistic](https://eslint.style) with single quotes, semi enabled, sorted imports, and dangling commas
- Aimed to be used without Prettier
- Designed to work with JSX, TypeScript, Vue, React, Preact, Svelte, Astro, Nuxt, SvelteKit, and Next.js out of the box
- Applies [Functional](https://github.com/eslint-functional/eslint-plugin-functional), [Perfectionist](https://perfectionist.dev), and [e18e](https://github.com/e18e/eslint-plugin) by default
- Lints for JSDoc, JSON, RegEx, TOML, and YAML
- Ships its own small [`@moso`](#custom-rules)-ruleset with security and hygiene rules
- Every config can be enabled/disabled
- Respects `.gitignore` by default
- Requires Node.js >= v22.23.4/v24.22.1/v26.12.1, ESLint v10+
- Enhanced security by [Socket's Bun Security Scanner](https://npmx.dev/package/@socketsecurity/bun-security-scanner)

> [!NOTE]
> **Note regarding TypeScript v7**
> See the [FAQ](#typescript-7)

## Configs

This section contains a list of the plugins used in the named configs that ship with this shareable config.

\- ✅ Enabled by default  
\- ☑️ Enabled by auto-detect  
\- 🌟 Enabled unless `lessOpinionated: true`  
\- 🟨 Can be enabled manually  
\- 🎨 Stylistic rules enabled  
\- 💭 Type-aware rules available by setting the path to your `tsconfig.json`  
\- ℹ️ Accessibility rules available with `a11y: true`  

<table>
<thead>
<tr>
<th align="left" width="1200" style="max-width: 100%">Plugin</th>
<th>💼</th>
<th>🎨</th>
<th>💭</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top">
<details><summary><strong>Astro</strong></summary>

[`eslint-plugin-astro`](https://ota-meshi.github.io/eslint-plugin-astro), [`astro-eslint-parser`](https://github.com/ota-meshi/astro-eslint-parser), [`eslint-plugin-jsx-a11y`](https://github.com/jsx-eslint/eslint-plugin-jsx-a11y)

</details></td>
<td valign="top">☑️ℹ️</td>
<td valign="top">🎨</td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>Baseline</strong></summary>

[`eslint-plugin-baseline-js`](https://github.com/3ru/eslint-plugin-baseline-js)

</details></td>
<td valign="top">✅</td>
<td valign="top"></td>
<td valign="top">💭</td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>e18e</strong></summary>

[`@e18e/eslint-plugin`](https://github.com/e18e/eslint-plugin)

</details></td>
<td valign="top">🌟</td>
<td valign="top"></td>
<td valign="top"></td>
</tr>
<tr>
<td>
<details><summary><strong>ESLint Comments</strong></summary>

[`eslint-plugin-eslint-comments`](https://eslint-community.github.io/eslint-plugin-eslint-comments)

</details>
</td>
<td valign="top">✅</td>
<td valign="top"></td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>Functional</strong></summary>

[`eslint-plugin-functional`](https://github.com/eslint-functional/eslint-plugin-functional)

</details></td>
<td valign="top">🌟</td>
<td valign="top">🎨</td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>Import Lite</strong></summary>

[`eslint-plugin-import-lite`](https://github.com/9romise/eslint-plugin-import-lite)

</details></td>
<td valign="top">✅</td>
<td valign="top">🎨</td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>JavaScript</strong></summary>

[`@eslint/js`](https://eslint.org), [`eslint-plugin-de-morgan`](https://github.com/azat-io/eslint-plugin-de-morgan), [`eslint-plugin-unused-imports`](https://github.com/sweepline/eslint-plugin-unused-imports)

</details></td>
<td valign="top">✅</td>
<td valign="top"></td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>JSDoc</strong></summary>

[`eslint-plugin-jsdoc`](https://github.com/gajus/eslint-plugin-jsdoc)

</details></td>
<td valign="top">🟨</td>
<td valign="top">🎨</td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>JSONC</strong></summary>

[`eslint-plugin-jsonc`](https://ota-meshi.github.io/eslint-plugin-jsonc)

</details></td>
<td valign="top">🟨</td>
<td valign="top">🎨</td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>JSX</strong></summary>

[`@stylistic/eslint-plugin`](https://eslint.style), [`eslint-plugin-jsx-a11y`](https://github.com/jsx-eslint/eslint-plugin-jsx-a11y)

</details></td>
<td valign="top">✅ℹ️</td>
<td valign="top">🎨</td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>Next.js</strong></summary>

[`@next/eslint-plugin-next`](https://nextjs.org/docs/app/api-reference/config/eslint)

</details></td>
<td valign="top">☑️</td>
<td valign="top"></td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>Node</strong></summary>

[`eslint-plugin-n`](https://github.com/eslint-community/eslint-plugin-n)

</details></td>
<td valign="top">✅</td>
<td valign="top"></td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>Perfectionist</strong></summary>

[`eslint-plugin-perfectionist`](https://perfectionist.dev)

</details></td>
<td valign="top">🌟</td>
<td valign="top"></td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>Promises</strong></summary>

[`eslint-plugin-promise`](https://github.com/eslint-community/eslint-plugin-promise)

</details></td>
<td valign="top">✅</td>
<td valign="top"></td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>Preact</strong></summary>

[`@eslint-react`](https://eslint-react.xyz), [`eslint-plugin-react-hooks`](https://www.npmjs.com/package/eslint-plugin-react-hooks), [`eslint-plugin-react-refresh`](https://github.com/ArnaudBarre/eslint-plugin-react-refresh), [`eslint-plugin-jsx-a11y`](https://github.com/jsx-eslint/eslint-plugin-jsx-a11y)

</details></td>
<td valign="top">☑️ℹ️</td>
<td valign="top">🎨</td>
<td valign="top">💭</td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>React</strong></summary>

[`@eslint-react`](https://eslint-react.xyz), [`@eslint-react/dom`](https://eslint-react.xyz), [`@eslint-react/hooks-extra`](https://eslint-react.xyz), [`@eslint-react/naming-convention`](https://eslint-react.xyz), [`@eslint-react/web-api`](https://eslint-react.xyz), [`eslint-plugin-react-hooks`](https://www.npmjs.com/package/eslint-plugin-react-hooks), [`eslint-plugin-react-you-might-not-need-an-effect`](https://github.com/NickvanDyke/eslint-plugin-react-you-might-not-need-an-effect), [`eslint-plugin-jsx-a11y`](https://github.com/jsx-eslint/eslint-plugin-jsx-a11y)

</details></td>
<td valign="top">☑️ℹ️</td>
<td valign="top">🎨</td>
<td valign="top">💭</td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>RegExp</strong></summary>

[`eslint-plugin-regexp`](https://ota-meshi.github.io/eslint-plugin-regexp)

</details></td>
<td valign="top">✅</td>
<td valign="top"></td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>Stylistic</strong></summary>

[`@stylistic/eslint-plugin`](https://eslint.style)

</details></td>
<td valign="top">✅</td>
<td valign="top">🎨</td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>Svelte</strong></summary>

[`eslint-plugin-svelte`](https://sveltejs.github.io/eslint-plugin-svelte), [`svelte-eslint-parser`](https://github.com/sveltejs/svelte-eslint-parser)

</details></td>
<td valign="top">☑️</td>
<td valign="top">🎨</td>
<td valign="top">💭</td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>TailwindCSS</strong></summary>

[`eslint-plugin-better-tailwindcss`](https://github.com/schoero/eslint-plugin-better-tailwindcss)

</details></td>
<td valign="top">☑️</td>
<td valign="top">🎨</td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>Test</strong></summary>

[`@vitest/eslint-plugin`](https://github.com/vitest-dev/eslint-plugin-vitest), [`eslint-plugin-no-only-tests`](https://github.com/levibuzolic/eslint-plugin-no-only-tests)

</details></td>
<td valign="top">✅</td>
<td valign="top"></td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>TOML</strong></summary>

[`eslint-plugin-toml`](https://ota-meshi.github.io/eslint-plugin-toml)

</details></td>
<td valign="top">✅</td>
<td valign="top">🎨</td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>TypeScript</strong></summary>

[`@typescript-eslint`](https://typescript-eslint.io), [`eslint-plugin-erasable-syntax-only`](https://github.com/JoshuaKGoldberg/eslint-plugin-erasable-syntax-only)

</details></td>
<td valign="top">☑️</td>
<td valign="top">🎨</td>
<td valign="top">💭</td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>Unicorn</strong></summary>

[`eslint-plugin-unicorn`](https://github.com/sindresorhus/eslint-plugin-unicorn)

</details></td>
<td valign="top">✅</td>
<td valign="top"></td>
<td valign="top"></td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>Vue</strong></summary>

[`eslint-plugin-vue`](https://eslint.vuejs.org), [`eslint-plugin-vuejs-accessibility`](https://vue-a11y.github.io/eslint-plugin-vuejs-accessibility)

</details></td>
<td valign="top">☑️ℹ️</td>
<td valign="top">🎨</td>
<td valign="top">💭</td>
</tr>
<tr>
<td valign="top">
<details><summary><strong>YAML</strong></summary>

[`eslint-plugin-yml`](https://ota-meshi.github.io/eslint-plugin-yml)

</details></td>
<td valign="top">✅</td>
<td valign="top">🎨</td>
<td valign="top"></td>
</tr>
</tbody>
</table>

## Custom rules

This config ships its own small plugin, registered as `@moso`. Each rule has full documentation next to its implementation.

| Rule | Description | Default | Fixable |
| --- | --- | --- | --- |
| [`avoid-barrel-files`](./src/rules/avoid-barrel-files/avoid-barrel-files.md) | Disallow *authoring* barrel files | ✅ | |
| [`no-bidi`](./src/rules/no-bidi/no-bidi.md) | Detect and stop trojan source attacks | ✅ | 🔧 |
| [`no-force-cast-via-top-type`](./src/rules/no-force-cast-via-top-type/no-force-cast-via-top-type.md) | Disallow `T as any as Q` casts | ✅ | |
| [`no-import-duplicates`](./src/rules/no-import-duplicates/no-import-duplicates.md) | Fix duplicate specifiers within an import | ✅ | 🔧 |
| [`no-import-from-dist`](./src/rules/no-import-from-dist/no-import-from-dist.md) | Prevent importing from `dist` folders | ✅ | |
| [`no-import-node-modules-by-path`](./src/rules/no-import-node-modules-by-path/no-import-node-modules-by-path.md) | Prevent importing `node_modules` by path | ✅ | |
| [`no-invisible-characters`](./src/rules/no-invisible-characters/no-invisible-characters.md) | Disallow invisible characters | ✅ | 🔧 |
| [`no-redundant-variable`](./src/rules/no-redundant-variable/no-redundant-variable.md) | Disallow variables that are immediately returned | | 🔧 |
| [`no-string-interpolation`](./src/rules/no-string-interpolation/no-string-interpolation.md) | Disallow multiline expressions in template literals | | |
| [`no-top-level-await`](./src/rules/no-top-level-await/no-top-level-await.md) | Prevent top-level `await` | ✅ | |
| [`no-unneeded-array-flat-map`](./src/rules/no-unneeded-array-flat-map/no-unneeded-array-flat-map.md) | Disallow `flatMap` with identity callbacks | | 🔧 |
| [`prefer-early-return`](./src/rules/prefer-early-return/prefer-early-return.md) | Prefer guard clauses over wrapped function bodies | | 🔧 |
| [`prefer-fetch`](./src/rules/prefer-fetch/prefer-fetch.md) | Enforce `fetch` over legacy HTTP clients | | |
| [`prefer-reduce-over-chaining`](./src/rules/prefer-reduce-over-chaining/prefer-reduce-over-chaining.md) | Prefer one `.reduce()` pass over `.map().filter()` chains | ✅ | |
| [`prefer-strict-number-guards`](./src/rules/prefer-strict-number-guards/prefer-strict-number-guards.md) | Enforce the syntactic patterns that keep numeric code analyzable | | |

## Usage

### Install

```shell
# npm
npm install -D eslint @moso/eslint-config

# pnpm
pnpm add -D eslint @moso/eslint-config

# bun
bun add -d eslint @moso/eslint-config
```

Create an `eslint.config.*` in the root of your project. You can use `.js` or `.ts`; `.mjs`/`.cjs` also works.

> [!NOTE]
> If you use `.ts`, you will need to install [`jiti`](https://unjs.io/packages/jiti) as a developer dependency:
> ```shell
> # npm
> npm install -D jiti
> 
> # pnpm
> pnpm add -D jiti
> 
> # bun
> bun add -d jiti
> ```

```ts
// eslint.config.*
import moso from '@moso/eslint-config';

export default moso();
```

<details>
<summary>
Combine with legacy config:
</summary>

If you still use some configs from the legacy `.eslintrc` format, you can use the [`@eslint/eslintrc`](https://npmjs.com/package/@eslint/eslintrc) package to convert them to the flat config.

```ts
// eslint.config.*
import moso from '@moso/eslint-config';
import { FlatCompat } from '@eslint/eslintrc';

const compat = new FlatCompat()

export default moso(
    {
        ignores: [],
    },

    // Legacy config
    ...compat.config({
        extends: [
            'eslint:recommended',
            // Other extends...
        ],
    })

    // Other flat configs...
);
```
> [!NOTE]
> `.eslintignore` no longer works in Flat config, see [customization](#customization) for more details.

</details>

### Add script for package.json

For example:

```json
{
    "scripts": {
        "lint": "eslint",
        "lint:fix": "eslint --fix"
    }
}
```

## VS Code support (auto fix)

<details>
<summary>Details</summary>

Install [VS Code ESLint extension](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)

Add the following settings to your `.vscode/settings.json`:

```jsonc
{
  // Disable the default formatter, use eslint instead
  "prettier.enable": false,
  "editor.formatOnSave": false,

  // Auto fix
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit",
    "source.organizeImports": "never"
  },

    // You can silence specific rules in your IDE, but still auto fix them
  "eslint.rules.customizations": [
    { "rule": "@stylistic/*", "severity": "off", "fixable": true },
    { "rule": "*-indent", "severity": "off", "fixable": true },
    { "rule": "*-spacing", "severity": "off", "fixable": true },
    { "rule": "*-spaces", "severity": "off", "fixable": true },
    { "rule": "*-order", "severity": "off", "fixable": true },
    { "rule": "*-dangle", "severity": "off", "fixable": true },
    { "rule": "*-newline", "severity": "off", "fixable": true },
    { "rule": "*quotes", "severity": "off", "fixable": true },
    { "rule": "*semi", "severity": "off", "fixable": true }
  ],

  // Enable eslint for all supported languages
  "eslint.validate": [
    "javascript",
    "javascriptreact",
    "typescript",
    "typescriptreact",
    "vue",
    "json",
    "jsonc",
    "yaml"
  ]
}
```

</details>

## Customization

Since v1.0.0, this config has been migrated to [ESLint Flat config](https://eslint.org/docs/latest/use/configure/configuration-files-new). It provides much better organization and composition. And speed!

Normally you only need to import the `moso` preset:

```ts
// eslint.config.*
import moso from '@moso/eslint-config';

export default moso();
```

### Configuration Options

Configure integrations by passing options to the main function:

```ts
// eslint.config.*
import moso from '@moso/eslint-config';

export default moso({
    // Stylistic rules (enabled by default)
    stylistic: false, // disable entirely
    stylistic: {
        indent: 4, // 2, or 'tab'
        jsx: true, // or false to disable JSX support
        quotes: 'single', // or 'double'
        semi: true, // or false
    },

    // Auto-detected, or enable explicitly
    astro: true,
    preact: true,
    react: true,
    svelte: true,
    typescript: true,
    vue: true,

    // JavaScript Baseline (enabled by default, reported as warnings)
    baseline: false, // disable entirely
    baseline: 'newly', // 'widely' (default), 'newly', or a year like 2023
    baseline: {
        baseline: 'widely',
        ignoreFeatures: [], // skip web-features by ID, supports RegExp via '/.../'
    },

    // JSDoc support
    jsdoc: true, // enable explicitly with reasonable defaults

    // File format support
    jsonc: false,
    yaml: false,

    // Replaces .eslintignore (no longer supported)
    ignores: {
        userIgnores: [
            '**/dist',
            '**/node_modules',
        ],
    },
});
```

### Overriding Rules

Pass additional flat config objects as arguments. Rules are scoped to specific file types:

```ts
// eslint.config.*
import moso from '@moso/eslint-config';

export default moso(
    {
        // First argument: moso config options
        vue: true,
        typescript: true,
    },
    {
        // Additional arguments: standard ESLint flat configs
        files: ['**/*.vue'],
        rules: {
            'vue/multi-word-component-names': ['error', { ignores: [] }],
        },
    },
    {
        // You can pass multiple config objects
        files: ['**/*.ts'],
        rules: {
            '@typescript-eslint/no-explicit-any': 'warn',
        },
    },
);
```

### Advanced Composition

`moso(options, ...userConfigs)` returns a `Promise<Linter.Config[]>`: a plain flat config array, not a chainable object. Extra configs (items, arrays, or promises of either) are appended after the generated ones, and since later items win, that is how you change or turn off rules anywhere, including those of a named config like `moso/javascript/rules`.

To place configs *before* the generated ones (so the generated rules win over them), flatten everything in order with `combine`, which takes the same mix of items, arrays, and promises:

```ts
// eslint.config.*
import moso, { combine } from '@moso/eslint-config';
import otherConfig from 'some-shareable-config';

export default combine(
    // Before the generated configs: its conflicting rules lose
    otherConfig,
    moso(
        {
            // moso config options
        },
        {
            // After the generated configs: no `files`, so it applies to every file
            rules: {
                'no-console': 'off',
                'no-debugger': 'off',
                'no-var': 'off',
            },
        },
    ),
);
```

<details>
<summary>Fine-grained config imports</summary>

You can import and compose individual configs directly. Only use this if you need granular control.
Composing by hand skips the factory, so each config takes the options the factory would otherwise resolve for it:

```ts
import {
    combine,
    comments,
    GLOB_DTS,
    GLOB_JSON,
    GLOB_JSON5,
    GLOB_JSONC,
    GLOB_SRC,
    GLOB_TS,
    GLOB_TSX,
    GLOB_VUE,
    GLOB_YAML,
    ignores,
    imports,
    javascript,
    jsdoc,
    jsonc,
    node,
    sortPackageJson,
    sortTsconfig,
    stylistic,
    StylisticConfigDefaults,
    typescript,
    unicorn,
    vue,
    yaml,
} from '@moso/eslint-config';

const functionalOptions = { functionalEnforcement: 'lite' as const, ignoreNamePattern: ['^[mM]ut_'] };
const parserOptions = { filesTypeAware: [GLOB_DTS, GLOB_TS, GLOB_TSX], ignoresTypeAware: [], parserOptions: {} };

export default combine(
    comments({}),
    ignores({}),
    imports({ files: [GLOB_DTS, GLOB_TS, GLOB_TSX], stylistic: StylisticConfigDefaults, typescript: true }),
    javascript(functionalOptions),
    jsdoc({ files: [GLOB_SRC], stylistic: StylisticConfigDefaults, typescript: true }),
    jsonc({ files: [GLOB_JSON, GLOB_JSON5, GLOB_JSONC], stylistic: StylisticConfigDefaults }),
    sortPackageJson(),
    sortTsconfig(),
    node({}),
    stylistic({ ...StylisticConfigDefaults, typescript: true }),
    typescript({
        ...functionalOptions,
        ...parserOptions,
        componentExts: ['vue'],
        files: [GLOB_SRC, GLOB_VUE],
        mode: 'none',
        stylistic: StylisticConfigDefaults,
        unsafe: 'warn',
    }),
    unicorn({ files: [GLOB_SRC] }),
    vue({ ...parserOptions, files: [GLOB_VUE], stylistic: StylisticConfigDefaults, typescript: true }),
    yaml({ files: [GLOB_YAML], stylistic: StylisticConfigDefaults }),
);
```

</details>

## Optional configs

### JSDoc

Disabled by default, will have to be enabled manually.

There are many ways JSDoc support can be configured. However, the most simple way is just enabling it which will use very reasonable defaults:

```ts
// eslint.config.*
import moso from '@moso/eslint-config';

export default moso({
    jsdoc: true,
});
```

This will enable the preset `recommended`, which is recommended starting rules for enforcing proper tag values, common tags exist, and tags are formatted and styled consistently.

Individual rules can be tweaked with the `overrides` property:

```ts
{
    jsdoc: {
        overrides: {
            'jsdoc/require-description': 'off',
        },
    },
}
```

## Frameworks

Framework support is auto-detected based on installed packages, but can be enabled explicitly. Dependencies are not bundled and will be prompted for installation.

> [!NOTE]
> **Note**: Framework support is just as opinionated as the rest of the config. If your favorite framework is missing, then you can always extend the config yourself.

### Astro

Auto-detected if you have [Astro](https://astro.build) installed. Enable explicitly:

```ts
// eslint.config.*
import moso from '@moso/eslint-config';

export default moso({
    astro: true,
});
```

Install dependencies when prompted, or manually:

```shell
# npm
npm install -D eslint-plugin-astro astro-eslint-parser

# pnpm
pnpm add -D eslint-plugin-astro astro-eslint-parser

# Bun
bun add -d eslint-plugin-astro astro-eslint-parser
```

> [!NOTE]
> Since Astro can be plugged with other frameworks as well, you'll be prompted to install the required packages for linting those as well. Example: If you have installed `@astrojs/react`, you'll be prompted to install the required packages to lint React.


### Preact

Auto-detected if you have Preact or the `@astrojs/preact` Astro framework integration installed. Enable explicitly:

```ts
// eslint.config.*
import moso from '@moso/eslint-config';

export default moso({
    preact: true,
});
```

Install dependencies when prompted, or manually:

```shell
# npm
npm install -D @eslint-react/eslint-plugin eslint-plugin-react-hooks eslint-plugin-react-refresh

# pnpm
pnpm add -D @eslint-react/eslint-plugin eslint-plugin-react-hooks eslint-plugin-react-refresh

# Bun
bun add -d @eslint-react/eslint-plugin eslint-plugin-react-hooks eslint-plugin-react-refresh
```

Replaces [`eslint-config-preact`](https://github.com/preactjs/eslint-config-preact), which doesn't support ESLint v10. Based on [`@eslint-react`'s Preact example](https://github.com/Rel1cx/eslint-react/blob/main/examples/preact/eslint.config.js). `@eslint-react` assumes React 19 semantics (e.g. `ref` as a prop instead of `forwardRef`).

### React

Auto-detected if you have React, Next.js, Nextra, Remix, Gatsby, or the `@astrojs/react` Astro framework integration installed. Enable explicitly:

```ts
// eslint.config.*
import moso from '@moso/eslint-config';

export default moso({
    react: true,
});
```

Install dependencies when prompted, or manually:

```shell
# npm
npm install -D @eslint-react/eslint-plugin eslint-plugin-react-hooks eslint-plugin-react-refresh eslint-plugin-react-you-might-not-need-an-effect

# pnpm
pnpm add -D @eslint-react/eslint-plugin eslint-plugin-react-hooks eslint-plugin-react-refresh eslint-plugin-react-you-might-not-need-an-effect

# Bun
bun add -d @eslint-react/eslint-plugin eslint-plugin-react-hooks eslint-plugin-react-refresh eslint-plugin-react-you-might-not-need-an-effect
```

### Svelte

Auto-detected if you have Svelte or SvelteKit installed. Enable explicitly:

```ts
// eslint.config.*
import moso from '@moso/eslint-config';

export default moso({
    svelte: true,
});
```

Install dependencies when prompted, or manually:

```shell
# npm
npm install -D eslint-plugin-svelte svelte-eslint-parser

# pnpm
pnpm add -D eslint-plugin-svelte svelte-eslint-parser

# Bun
bun add -d eslint-plugin-svelte svelte-eslint-parser
```

Lints `.svelte` components as well as `.svelte.js` and `.svelte.ts` rune modules. A few things differ from the rest of the config:

- `let` is how Svelte declares state and props (`$state`, `$props`, `export let`), so `functional/no-let` is disabled for Svelte files, and rune modules don't need the `mut_`-prefix. [`svelte/prefer-const`](https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-const) takes over from `prefer-const`, and ignores `$props` and `$derived`
- Attributes in markup use double quotes, regardless of the `quotes` setting for JavaScript
- With TypeScript enabled, `<script>`-blocks must use `lang="ts"` (unless `lessOpinionated: true`)
- `src/lib` (SvelteKit's `$lib`) is linted, even though `**/lib` is ignored by default, and `.svelte-kit` is ignored

### Vue

Auto-detected if you have Vue, Nuxt, VitePress, or the `@astrojs/vue` Astro framework integration installed. Enable explicitly:

```ts
// eslint.config.*
import moso from '@moso/eslint-config';

export default moso({
    vue: true,
});
```

Install dependencies when prompted, or manually (the Vue parser and SFC processors are already bundled as dependencies):

```shell
# npm
npm install -D eslint-plugin-vue

# pnpm
pnpm add -D eslint-plugin-vue

# Bun
bun add -d eslint-plugin-vue
```

> [!CAUTION]
> Since Vue 2 has [reached EOL](https://v2.vuejs.org/eol), this config does not support Vue 2. If you need support for Vue 2, you'll need to disable the imported configs from Vue 3, and replace them with the Vue 2 ones. You can see an inspiring example on [`eslint-plugin-vue`](https://eslint.vuejs.org/user-guide/#usage). I recommend upgrading to Vue 3 if possible.

### Typed Linting

You can optionally enable [typed linting](https://typescript-eslint.io/getting-started/typed-linting). These are also known as "rules that require types", or simply "type-aware rules". This enables for much deeper insight into your code.

You enable them by passing your project's root directory to the `projectRoot` option inside `typescript`.

> [!WARNING]
> Enabling these rules will come with a slight performance cost, [explained here](https://typescript-eslint.io/getting-started/typed-linting/#performance).
>
> To make things even more complicated, if you have enabled typed linting but disabled [`@stylistic`](https://eslint.style), it will also disable the type-aware rules [considered stylistic](https://typescript-eslint.io/rules/?=stylistic-typeInformation).

```ts
// eslint.config.*
import moso from '@moso/eslint-config';

export default moso(
    {
        typescript: {
            projectRoot: import.meta.dirname,

            // If you wish to override any of these rules, use `overridesTypeAware`:
            overridesTypeAware: {
                '@typescript-eslint/no-deprecated': 'off',
            },
        },
    },
);
```

> [!NOTE]
> TypeScript will still be auto-detected if you have the `typescript`-package installed, and any non-type-aware `@typescript-eslint`-rules will still be applied. *Typed Linting* is considered as an extra option.

#### Disable type-aware

You can disable the type-aware layer entirely, or exclude certain globs or specific files from it:

```ts
// eslint.config.*
import moso from '@moso/eslint-config';

export default moso({
    typescript: {
        projectRoot: import.meta.dirname,

        // Kill switch: keep regular TypeScript rules, drop the type-aware layer
        disableTypeAwareRules: true,

        // ...or keep it, but exclude globs or specific files from it
        ignoresTypeAware: [
            '**/*.{js,jsx}',
            '**/components/User.tsx',
        ],
    },
});
```

### Editor specific non-fixes

Some rules are deemed as 'non-fixable' when inside your editor with ESLint integration:

- [`prefer-const`](https://eslint.org/docs/rules/prefer-const)
- [`unused-imports/no-unused-imports`](https://github.com/sweepline/eslint-plugin-unused-imports)
- [`no-only-tests/no-only-tests`](https://github.com/levibuzolic/eslint-plugin-no-only-tests)

Before v1.0.0, they used to be hard disabled. But with a [helper](https://github.com/antfu/eslint-flat-config-utils#composerdisablerulesfix), they are now just marked as 'non-fixable'. They are re-applied when you're linting through a terminal, or by using [Lint Staged](#lint-staged).

```ts
// eslint.config.*
import moso from '@moso/eslint-config';

export default moso({
    isInEditor: false,
});
```

### Lint Staged

Linting and auto-fixing before every commit is easy, you just add the following to your `package.json`:

```jsonc
{
    "simple-git-hooks": {
        "pre-commit": "npx lint-staged" // or pnx/bunx
    },
    "nano-staged": {
        "*": "eslint --fix"
    }
}
```

and then

```shell
# npm
npm install -D nano-staged simple-git-hooks

# pnpm
pnpm add -D nano-staged simple-git-hooks

# Bun
bun add -d nano-staged simple-git-hooks


# to activate the hooks:
npx simple-git-hooks # npm

pnx simple-git-hooks  # pnpm

bunx simple-git-hooks # bun
```

## FAQ

### ESLint v9, older Node.js versions?

ESLint v9 reached [EOL on August 6th, 2026](https://eslint.org/version-support). The world of development moves fast, and as with Vue v2.x, I don't intend to support versions that have reached EOL unless absolutely necessary. The same goes with older Node.js versions.

Even though ESLint v10 supports Node.js `v20.19.0` (as of current status), this version has also reached EOL. The rest of their requirements mention `v22.13.0` and `>= 24`.

> [!WARN]
> However, the **minimum requirements** has been raised in this project based on the [Node2Shell CVE](https://www.aikido.dev/blog/node2shell-nodejs-brotli-rce-cve-2026-111497) to match all patched versions of Node.js.

### TypeScript 7?

TypeScript 7.0 [does not ship a compiler API](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) (a new one supposedly arrives in 7.1), so [`typescript-eslint`](https://typescript-eslint.io) - and therefore all TypeScript linting in this config - cannot run against it. TypeScript's supported setup is running TypeScript 6 side-by-side through the [`@typescript/typescript6`](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6.0) compatibility package, aliased so tooling that imports `typescript` keeps working:

```shell
# npm
npm install -D typescript@npm:@typescript/typescript6

# pnpm
pnpm add -D typescript@npm:@typescript/typescript6

# Bun
bun add -d typescript@npm:@typescript/typescript6
```

Optionally keep TypeScript 7's own `tsc` around as well:

```json
{
    "devDependencies": {
        "@typescript/native": "npm:typescript@^7.0.2",
        "typescript": "npm:@typescript/typescript6@^6.0.2"
    }
}
```

With the alias in place, this config works unchanged. Without it, the config detects TypeScript >7 and fails fast: an explicit `typescript: true` throws with these instructions, while auto-detection prints a warning and degrades to JavaScript-only linting instead of crashing inside the parser.

**Keep in mind**, this is temporary until an API is provided by TypeScript for v7.

> [!NOTE]
> As per v8.65.0, `@typescript-eslint` will also display a warning if TypeScript v7 is detected.

### I want it less opinionated

No problem. I've extracted the things that I've deemed *very opinionated* in each integration, and made a setting that helps you disable all of it in one go.

```ts
// eslint.config.*
import moso from '@moso/eslint-config';

export default moso({
    lessOpinionated: true,
});
```

> [!NOTE]
> The above will also disable `e18e`, `functional`, and `perfectionist` completely. An explicit setting for any of them (`true`, an object, or for `functional` an enforcement level) wins over `lessOpinionated` and re-enables it, as demonstrated below

```ts
{
    // Disable opinionated rules
    lessOpinionated: true,

    // Re-enable functional - a string sets the enforcement level directly
    functional: 'lite', // 'lite' | 'recommended' | 'strict'

    // ...or as an object:
    functional: {
        functionalEnforcement: 'recommended',
    },

    // Re-enable `e18e` and `perfectionist` - `true`, or an object such as `{ overrides }`
    e18e: true,
    perfectionist: true,
}
```

### Prettier? dprint?

You can still use these to format files that aren't linted with this config, however, I strongly recommend you only format your code with ESLint, as Prettier and other AST-reading-then-reprint projects tend to ignore stuff like the original line breaks and might also cause inconsistent diffs when committing code.

### How to format CSS?

You will need to install and configure [`stylelint`](https://stylelint.io) yourself, unfortunately.

`v3.2.0` added linting support for TailwindCSS, however.

### I prefer `this` or `that` rule

No worries, you can always override the rules locally in your project to fit your needs. If that doesn't cut it, you're welcome to fork this project and maintain your own config.

## Inspiration

This ESLint config is heavily inspired by (and uses some of the same logic of):

\- [@antfu/eslint-config](https://github.com/antfu/eslint-config)  
\- [@rebeccastevens/eslint-config](https://github.com/RebeccaStevens/eslint-config-rebeccastevens)  
\- [@eslint-sukka/eslint-config](https://github.com/SukkaW/eslint-config-sukka)  

[Anthony Fu](https://github.com/antfu)'s config inspired me to take the journey, but this project has since evolved into a personal project. Especially Rebecca's config and strict(er) approach to coding has pushed me towards a stricter coding environment, with [Functional](https://github.com/eslint-functional/eslint-plugin-functional) and [Azat](https://github.com/azat-io)'s [Perfectionist](https://perfectionist.dev) and [De Morgan](https://github.com/azat-io/eslint-plugin-de-morgan) enabled.

A personal thank-you to Anthony, Rebecca, Sukka, and Azat, and everyone else who contributed to their projects.

*Some* rules are the same, however, there are some differences:

- My own opinionated rules added
- Stylistic, Perfectionist, and Functional enabled per default
- More freedom to disable every individual config, or only disable the opinionated parts
- Deprecated Vue 2 support
- Simplification in some areas
- Better type-aware checks
- Plugin memoization
- Optional a11y support for JSX, React and Vue
- No dangerous plugin renaming (except for `node`)

## License

[BSD 3-Clause](./LICENSE) License
