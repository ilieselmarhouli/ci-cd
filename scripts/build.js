const { copyFileSync, mkdirSync } = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');

mkdirSync(dist, { recursive: true });
for (const filename of ['app.js', 'server.js']) {
  copyFileSync(path.join(root, 'src', filename), path.join(dist, filename));
}

console.log('Build disponible dans dist/');
