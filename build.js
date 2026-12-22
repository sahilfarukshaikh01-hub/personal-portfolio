const fs = require('fs');
const path = require('path');

const output = path.join(__dirname, 'dist');
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
for (const entry of ['index.html', '404.html', 'assets']) {
  fs.cpSync(path.join(__dirname, entry), path.join(output, entry), { recursive: true });
}
console.log('Static site built in dist/');
