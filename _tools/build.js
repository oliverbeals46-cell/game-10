// BUILD: turns the readable game code in _src/ into the scrambled website files.
//   _src/index.html + _src/js/*.js + _src/css/style.css   (the real code: edit these!)
//   ->  index.html, js/game.min.js, css/style.css          (what the website uses: scrambled)
// Folders starting with "_" are never put on the website by GitHub Pages, so _src stays off the site.
// Run:  cd _tools && npm install && node build.js
const fs = require('fs');
const path = require('path');
const { minify } = require(process.env.TERSER_PATH || 'terser');

const root = path.resolve(__dirname, '..');
const src = path.join(root, '_src');
const v = new Date().toISOString().replace(/\D/g, '').slice(0, 12);

(async () => {
  const html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
  const tags = [...html.matchAll(/<script src="js\/([\w.-]+\.js)(?:\?[^"]*)?"><\/script>\s*/g)];
  if (!tags.length) throw new Error('no <script> tags found in _src/index.html');
  const code = tags.map((m) => `// ${m[1]}\n` + fs.readFileSync(path.join(src, 'js', m[1]), 'utf8')).join('\n;\n');
  const out = await minify(code, {
    toplevel: true,
    compress: { passes: 2 },
    mangle: { toplevel: true },
    keep_classnames: true,           // a few colours are looked up by class name
    format: { comments: false },
  });
  fs.mkdirSync(path.join(root, 'js'), { recursive: true });
  fs.writeFileSync(path.join(root, 'js', 'game.min.js'), out.code);

  // index.html: every script tag becomes ONE scrambled file
  let page = html.slice(0, tags[0].index) + `<script src="js/game.min.js?v=${v}"></script>\n` + html.slice(tags[tags.length - 1].index + tags[tags.length - 1][0].length);
  page = page.replace(/<!--[\s\S]*?-->/g, '').replace(/css\/style\.css(\?v=\d+)?/, `css/style.css?v=${v}`);
  fs.writeFileSync(path.join(root, 'index.html'), page);

  // stylesheet: comments and extra spaces removed
  const css = fs.readFileSync(path.join(src, 'css', 'style.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').replace(/\n+/g, '\n');
  fs.mkdirSync(path.join(root, 'css'), { recursive: true });
  fs.writeFileSync(path.join(root, 'css', 'style.css'), css);
  console.log(`built: js/game.min.js (${(out.code.length / 1024).toFixed(0)} KB from ${(code.length / 1024).toFixed(0)} KB, ${tags.length} files)`);
})().catch((e) => { console.error('BUILD FAILED:', e.message); process.exit(1); });
