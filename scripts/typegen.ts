import fs from 'node:fs/promises';

import { flatConfigsToRulesDTS } from 'eslint-typegen/core';

import { moso } from '../src/factory';
import { full } from '../src/presets';

const configs = await moso(full);

const configNames = configs.reduce<string[]>((mut_names, { name }) => {
    if (name !== undefined) mut_names.push(`'${name}'`);
    return mut_names;
}, []);

const dts = await flatConfigsToRulesDTS(configs, { includeAugmentation: false });
const fullDts = `// @ts-nocheck\n
${dts}\n\n

// Names of all the configs\n
export type ConfigNames = ${configNames.join(' | ')};
`;

await fs.writeFile('src/typegen.d.ts', fullDts);
