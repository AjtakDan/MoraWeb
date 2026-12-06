import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const demos = ['tichy-strih', 'lume-basso', 'letokres', 'protitah'];
const projects = [...demos, 'moraweb'];

for (const project of projects) {
  const directory = fileURLToPath(new URL(`../${project}/`, import.meta.url));
  console.log(`Building ${project}`);
  execFileSync(process.execPath, ['scripts/build.mjs'], {
    cwd: directory,
    stdio: 'inherit',
  });
}
