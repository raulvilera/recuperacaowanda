// Gera a pasta public/ com o código da página embaralhado (o código legível fica só no repositório privado).
const fs = require('fs'), path = require('path');
const JO = require('javascript-obfuscator');
const OUT = path.join(__dirname, 'public');
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT);

const BUILD = (process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now())).slice(0, 12);
let html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').replace("'__BUILD__'", JSON.stringify(BUILD));
fs.writeFileSync(path.join(OUT, 'version.json'), JSON.stringify({ v: BUILD }));
html = html.replace(/<script>([\s\S]*?)<\/script>/g, (_, js) => {
  const r = JO.obfuscate(js, {
    compact: true, target: 'browser', renameGlobals: false,
    identifierNamesGenerator: 'hexadecimal',
    stringArray: true, stringArrayEncoding: ['base64'], stringArrayThreshold: 0.75,
    stringArrayRotate: true, stringArrayShuffle: true, splitStrings: false,
    controlFlowFlattening: false, deadCodeInjection: false, selfDefending: false,
    transformObjectKeys: false, unicodeEscapeSequence: false
  });
  return '<script>' + r.getObfuscatedCode() + '</script>';
});
html = html.replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<style>([\s\S]*?)<\/style>/g, (_, c) => '<style>' + c.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '') + '</style>');
fs.writeFileSync(path.join(OUT, 'index.html'), html);

for (const f of ['guias.json', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest', 'sw.js'])
  fs.copyFileSync(path.join(__dirname, f), path.join(OUT, f));
console.log('public/ pronto:', fs.readdirSync(OUT).join(', '), '| index.html', html.length, 'bytes');
