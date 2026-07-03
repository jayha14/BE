const tsConfigPaths = require('tsconfig-paths');
const path = require('path');
const fs = require('fs');

const root = path.resolve(__dirname);
const distDir = path.join(root, 'dist');

tsConfigPaths.register({
  baseUrl: root,
  paths: {
    'src/*': [fs.existsSync(distDir) ? 'dist/*' : 'src/*'],
  },
});
