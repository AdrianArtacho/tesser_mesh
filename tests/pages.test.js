const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const editor = require('../tools/editor');
const exportDevice = require('../src/export-device');
const read = file => fs.readFileSync(path.join(__dirname,'..',file));

test('Pages serves the current self-contained editor with the stock grid', () => {
  const html = read('index.html').toString();
  assert.equal(html,editor());
  assert.ok(html.includes('window.deviceTemplate='));
  assert.ok(!html.includes('window.initialLayout='));
  assert.ok(!html.includes('<script src='));
});

test('the device and exported copies open only the fixed Pages URL on an editor click', () => {
  const stock = read('tesser_mesh.amxd');
  const custom = exportDevice(JSON.parse(stock.subarray(32,-1)),require('../examples/two-rooms.mesh.json'),45);
  for (const data of [stock,Buffer.from(custom)]) {
    const calls = [];
    const context = vm.createContext({mgraphics:{init(){},redraw(){}},
      max:{message(...args){calls.push(args);}},outlet(){}});
    const patch = JSON.parse(data.subarray(32,-1)).patcher;
    vm.runInContext(patch.boxes.find(b=>b.box.id==='screen').box.textfile.text,context);
    context.recall(0);
    context.onidle(540,16);
    context.onclick(540,42);
    context.note(37,96);
    assert.deepEqual(calls,[]);
    const state = vm.runInContext('JSON.stringify(player)',context);
    context.onclick(540,16);
    assert.deepEqual(calls,[['launchbrowser','https://adrianartacho.github.io/tesser_mesh/']]);
    assert.equal(vm.runInContext('JSON.stringify(player)',context),state);
  }
});
