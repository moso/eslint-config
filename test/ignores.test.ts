import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { it, vi } from 'vitest';

import { ignores } from '../src/configs';

it('reads the nearest `.gitignore` upwards, so a monorepo package gets the root one', async ({ expect, onTestFinished }) => {
    const root = mkdtempSync(path.join(tmpdir(), 'moso-gitignore-'));
    const packageDir = path.join(root, 'packages', 'app');

    mkdirSync(packageDir, { recursive: true });
    writeFileSync(path.join(root, '.gitignore'), 'generated/\n');

    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(packageDir);

    onTestFinished(() => {
        cwd.mockRestore();
        rmSync(root, { force: true, recursive: true });
    });

    const configs = await ignores({});
    const gitignore = configs.find((config) => config.name === 'moso/ignores/gitignore');

    expect(gitignore?.ignores).toContainEqual(expect.stringContaining('generated'));
});
