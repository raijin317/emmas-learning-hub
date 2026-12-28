/* Runs Vitest. On Windows it fails with "failed to find the current suite" when the folder is opened as d:\ instead of D:\,
   which is how VS Code opens it, so the drive letter is fixed first. Extra arguments go straight to Vitest. */
import { spawnSync } from 'node:child_process';

const cwd = process.cwd().replace(/^[a-z]:/, drive => drive.toUpperCase());
const args = ['node_modules/vitest/vitest.mjs', 'run', ...process.argv.slice(2)];
process.exit(spawnSync(process.execPath, args, { cwd, stdio: 'inherit' }).status ?? 1);
