import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const violations = [];

async function javascriptFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const target = path.join(directory, entry.name);
      if (entry.isDirectory()) return javascriptFiles(target);
      return entry.name.endsWith('.js') ? [target] : [];
    }),
  );
  return files.flat();
}

for (const sourceRoot of [
  'application',
  'api',
  'core',
  'hooks',
  'pages',
  'step_definitions',
  'unit',
  'utils',
]) {
  for (const file of await javascriptFiles(path.join(root, sourceRoot))) {
    const content = await readFile(file, 'utf8');
    if (/waitForTimeout\s*\(/.test(content)) {
      violations.push(`${path.relative(root, file)}: fixed wait`);
    }
  }
}

for (const file of await javascriptFiles(path.join(root, 'step_definitions'))) {
  const content = await readFile(file, 'utf8');
  if (/this\.(?:page|context)\b/.test(content)) {
    violations.push(`${path.relative(root, file)}: step accesses browser or context directly`);
  }
}

if (violations.length) {
  throw new Error(`Architecture violations:\n${violations.join('\n')}`);
}

process.stdout.write('Architecture checks passed.\n');
