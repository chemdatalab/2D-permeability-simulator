/**
 * scripts/check-syntax.js
 * Cross-platform ES module syntax verification using Node's built-in parser (--check).
 */

import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const dirs = ['js', 'tests', 'scripts'];
const files = [];

for (const dir of dirs) {
  for (const entry of readdirSync(dir)) {
    if (entry.endsWith('.js')) {
      files.push(join(dir, entry));
    }
  }
}

for (const file of files) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}

console.log(`Syntax OK (${files.length} JS modules checked).`);
