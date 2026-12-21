const fs = require('node:fs');
const path = require('node:path');
const Mesh = require('../src/mesh');
const {device} = require('./build');

function editor(data) {
  const read = filename => fs.readFileSync(path.join(__dirname,'..',filename),'utf8');
  const literal = value => JSON.stringify(value).replace(/</g,'\\u003c');
  const initial = data ? 'window.initialLayout='+literal(Mesh.serialize(Mesh.compile(data)))+';' : '';
  const setup = '<script>window.deviceTemplate='+literal(device())+';'+initial+'</script>';
  return read('preview.html')
    .replace(/<script src="(src\/[^"]+\.js)"><\/script>/g,(_,src)=>'<script>\n'+read(src)+'\n</script>')
    .replace('<main>',()=>'<main>\n'+setup);
}

if (require.main === module) {
  const [out,file] = process.argv.slice(2);
  if (!out || !out.endsWith('.html')) throw new Error('Usage: node tools/editor.js new-editor.html [layout.json]');
  const data = file ? JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')) : null;
  fs.writeFileSync(out,editor(data),{flag:'wx'});
}
module.exports = editor;
