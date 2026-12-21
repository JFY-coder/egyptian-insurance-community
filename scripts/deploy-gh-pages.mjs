import { execSync } from 'node:child_process';
import { appendFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const REPO_URL = 'https://github.com/JFY-coder/egyptian-insurance-community.git';
const BASE_PATH = '/egyptian-insurance-community/';

console.log('1/3 Building production bundle for GitHub Pages...');
execSync('npx vite build', {
  stdio: 'inherit',
  env: { ...process.env, VITE_BASE_PATH: BASE_PATH },
});

const distDir = join(process.cwd(), 'dist');
writeFileSync(join(distDir, '.nojekyll'), '');

const distGit = join(distDir, '.git');
if (existsSync(distGit)) {
  rmSync(distGit, { recursive: true, force: true });
}

console.log('2/3 Publishing dist/ to gh-pages branch...');
const runInDist = (cmd) => execSync(cmd, { cwd: distDir, stdio: 'inherit' });

runInDist('git init -b gh-pages');
runInDist('git config user.name "JFY-coder"');
runInDist('git config user.email "307413492+JFY-coder@users.noreply.github.com"');
appendFileSync(
  join(distGit, 'config'),
  '\n[credential]\n\thelper =\n\thelper = !gh auth git-credential\n'
);
runInDist('git add -A');
runInDist('git commit -m "Deploy Egyptian Insurance Community to GitHub Pages"');
runInDist(`git remote add origin ${REPO_URL}`);
runInDist('git push -f origin gh-pages');

rmSync(distGit, { recursive: true, force: true });
console.log('3/3 Deployment complete: https://jfy-coder.github.io/egyptian-insurance-community/');
