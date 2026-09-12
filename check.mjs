import { execSync } from 'child_process';
try {
  execSync('npx tsc -b', { stdio: 'inherit', cwd: process.cwd() });
} catch (e) {
  process.exit(1);
}
