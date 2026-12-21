const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Mesh = require('../src/mesh');
const G = require('../src/engine');
const iris = require('../src/iris');
const build = require('../tools/build');
const score = require('../tools/score');
const root = path.join(__dirname,'..');
const grid = Mesh.compile({grid:[3,3,36]});

test('grids connect sides, exclude corners, and preserve extreme MIDI addresses', () => {
  assert.deepEqual(grid.byNote.get(36).neighbors,[37,39]);
  assert.deepEqual(grid.byNote.get(40).neighbors,[37,39,41,43]);
  const all = Mesh.compile({grid:[16,8,0]});
  assert.equal(all.byNote.get(127).neighbors.length,2);
  assert.equal(Mesh.serialize(all).edges.length,232);
  assert.throws(()=>Mesh.compile({grid:[16,8,1]}));
  assert.equal(Mesh.contains(grid.byNote.get(36),0.5,0.5),true);
});

test('VirtualFace import matches split, reversed and slightly separated boundaries', () => {
  const keys = [
    {shape:'polygon',midiNote:101,points:[[0,0],[1,0],[1,2],[0,2]]},
    {shape:'polygon',midiNote:3,points:[[1,0],[1,1],[2,1],[2,0]]},
    {shape:'polygon',midiNote:21,points:[[1.01,1],[2,1],[2,2],[1.01,2]]}
  ];
  const m = Mesh.compile({keys});
  assert.deepEqual(m.byNote.get(101).neighbors,[3,21]);
  assert.deepEqual(Mesh.compile({keys,tolerance:0}).byNote.get(101).neighbors,[3]);
  const saved = Mesh.serialize(m);
  assert.deepEqual(Mesh.serialize(Mesh.compile(saved)),saved);
  assert.deepEqual(Mesh.compile({keys,edges:[[21,3]]}).byNote.get(101).neighbors,[]);
  assert.throws(()=>Mesh.compile({keys,edges:[[101,8]]}));
  assert.throws(()=>Mesh.compile({keys:[keys[0],keys[0]]}));
  assert.throws(()=>Mesh.compile({cells:[{note:101,points:[[0,0],[1,0],[2,0]]}]}));
  assert.throws(()=>Mesh.compile({keys:[]}));
});

test('ripples visit each cell at shortest graph distance, including radial layouts', () => {
  const plan = G.plan(grid,40,1,G.defaults);
  assert.deepEqual(plan,[[40],[37,39,41,43]]);
  const waves = G.plan(Mesh.compile(iris()),36,127,G.defaults);
  assert.deepEqual(waves.map(f=>f.length),[1,6,12,18,24]);
  assert.equal(new Set(waves.flat()).size,61);
  const sparse = Mesh.compile({...Mesh.grid(3,3,36),edges:[[40,36],[36,44]]});
  assert.deepEqual(G.plan(sparse,40,127,G.defaults),[[40],[36],[44]]);
  assert.deepEqual(G.plan(sparse,42,127,{mode:3,seed:1}),[[42]]);
  assert.deepEqual(G.plan(sparse,90,127,G.defaults),[]);
});

test('walks are reproducible, traverse neighbours, and avoid immediate returns when possible', () => {
  for (const mesh of [grid,Mesh.compile(iris())]) {
    const walk = seed => G.plan(mesh,37,127,{mode:3,seed}).flat();
    assert.deepEqual(walk(7),walk(7));
    assert.notDeepEqual(walk(7),walk(32));
    const steps = walk(0);
    assert.equal(steps.length,17);
    for (let i=1;i<steps.length;i++) {
      const neighbors = mesh.byNote.get(steps[i-1]).neighbors;
      assert.ok(neighbors.includes(steps[i]));
      if (neighbors.length>1) assert.notEqual(steps[i],steps[i-2]);
    }
  }
});

test('the ray follows the velocity compass and stair-steps along a diagonal', () => {
  for (const [v,target] of [[1,41],[33,43],[65,39],[97,37]]) {
    assert.deepEqual(G.plan(grid,40,v,{mode:4}),[[40],[target]]);
  }
  const route = G.plan(grid,36,17,{mode:4}).flat();
  assert.equal(route.length,5);
  assert.equal(route.at(-1),44);
  assert.deepEqual(G.plan(grid,36,65,{mode:4}),[[36]]);
});

test('column and sweep use position even for unmapped input pitches', () => {
  assert.deepEqual(G.plan(grid,0,80,{mode:1}),[[36,39,42]]);
  assert.deepEqual(G.plan(grid,127,80,{mode:1}),[[38,41,44]]);
  assert.deepEqual(G.plan(grid,64,80,{mode:5}),[[37,40,43],[38,41,44]]);
});

test('short triggers survive release, follow tempo, fade and produce balanced note-offs', () => {
  const log = [];
  const p = new G.Player(grid,(n,v)=>log.push([n,v]));
  p.note(36,1);
  p.note(36,0);
  p.control(20,0);
  p.advance(125);
  assert.deepEqual(log,[[36,112],[36,0],[36,56],[37,112],[39,112]]);
  p.bpm = 60;
  p.advance(249);
  assert.equal(p.levels[37],112);
  p.advance(1);
  assert.equal(p.levels[37],56);
  p.advance(250);
  assert.equal(p.levels.some(Boolean),false);
  for (const n of [36,37,39]) assert.deepEqual(log.filter(x=>x[0]===n).map(x=>x[1]),[112,0,56,0]);
});

test('overlap respects maximum brightness and held notes release after mode changes', () => {
  const p = new G.Player(grid,()=>{});
  p.control(20,0);
  p.control(23,127);
  p.note(37,44);
  p.control(20,2);
  p.control(22,0);
  p.note(36,1);
  p.advance(125);
  assert.equal(p.levels[37],127);
  p.advance(125);
  assert.equal(p.levels[37],44);
  p.note(37,0);
  assert.equal(p.levels[37],0);
  p.note(40,127);
  p.control(123,0);
  assert.equal(p.voices.length,0);
  assert.equal(p.levels.some(Boolean),false);
});

test('standalone device build matches sources, including embedded JavaScript and Live state wiring', () => {
  const file = fs.readFileSync(path.join(root,'tesser_mesh.amxd'));
  assert.ok(build.amxd(build.device()).equals(file));
  assert.equal(file.subarray(8,12).toString(),'mmmm');
  assert.equal(file.readUInt32LE(28),file.length-32);
  const patch = JSON.parse(file.subarray(32,-1)).patcher;
  const boxes = Object.fromEntries(patch.boxes.map(({box})=>[box.id,box]));
  for (const {patchline:{source:[s,i],destination:[d,j]}} of patch.lines) {
    assert.ok(boxes[s].numoutlets>i && boxes[d].numinlets>j);
  }
  assert.equal(boxes.state.saved_object_attributes.parameter_enable,1);
  assert.equal(boxes.state.saved_attribute_attributes.valueof.parameter_type,3);
  assert.equal(boxes.screen.textfile.embed,1);
  assert.ok(score().equals(fs.readFileSync(path.join(root,'examples/Mesh Study.mid'))));
});

test('panel import, save, restore and stop work in independent embedded runtimes', () => {
  const code = build.device().patcher.boxes.find(b=>b.box.id==='screen').box.textfile.text;
  const file = JSON.stringify({grid:[4,4,0]});
  function instance() {
    const sent = [[],[],[]], errors = [];
    const context = vm.createContext({mgraphics:{init(){},redraw(){}},
      error:s=>errors.push(s),outlet:(i,v)=>sent[i].push(JSON.parse(JSON.stringify(v))),
      File:class {constructor(){this.isopen=true;this.eof=file.length;} readstring(){return file;} close(){}}
    });
    vm.runInContext(code,context);
    return {context,sent,errors};
  }
  const a = instance();
  a.context.onclick(250,142);
  assert.deepEqual(a.sent[2],['bang']);
  a.context.loadmesh('sample.json');
  a.context.onclick(220,39);
  a.context.control(20,3);
  const b = instance();
  b.context.recall(...a.sent[1].at(-1));
  assert.deepEqual(b.errors,[]);
  b.context.playing(1);
  b.context.note(0,127);
  b.context.playing(0);
  assert.deepEqual(b.sent[0],[[144,0,112],[128,0,0]]);
  b.context.recall(1,'mBAD');
  assert.equal(b.errors.length,1);
  b.context.note(1,127);
  b.context.recall(0);
  assert.deepEqual(b.sent[0].slice(-2),[[144,1,112],[128,1,0]]);
});

test('the offline editor packages a new device with a complete custom graph', () => {
  const editor = require('../tools/editor');
  const rooms = require('../examples/two-rooms.mesh.json');
  const layout = Mesh.serialize(Mesh.compile(rooms));
  const html = editor(rooms);
  assert.ok(html.includes('window.deviceTemplate=') && !html.includes('<script src='));
  const patch = JSON.parse(build.amxd(build.device(),layout).subarray(32,-1));
  const source = patch.patcher.boxes.find(entry=>entry.box.id==='screen').box.textfile.text;
  const serialized = vm.runInNewContext(source+'\nJSON.stringify(Mesh.serialize(player.mesh))',
    {mgraphics:{init(){},redraw(){}}});
  assert.deepEqual(JSON.parse(serialized),layout);
  assert.deepEqual(G.plan(Mesh.compile(layout),37,1,G.defaults),[[37],[36,38,40]]);
});
