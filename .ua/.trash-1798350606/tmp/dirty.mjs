import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
const [pr, root] = process.argv.slice(2);
const core = await import(pathToFileURL(pr + '/packages/core/dist/index.js').href);
const git = a => execFileSync('git', a, { cwd: root, encoding: 'utf8' }).split('\0');
const ig = core.createIgnoreFilter(root, []);
const d = new Set([...git(['diff','HEAD','--name-only','-z','--relative','--','.']), ...git(['ls-files','--others','--exclude-standard','-z','--','.'])]
  .filter(p => p && !['.ua','.understand-anything'].includes(p.split('/')[0]) && (['.gitignore','.understandignore'].includes(p.split('/').at(-1)) || !ig.isIgnored(p))));
console.log([...d].join('\n'));
