const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const G = require('../src/engine');
const Mesh = require('../src/mesh');
const build = require('../tools/build');
const exportDevice = require('../src/export-device');
const score = require('../tools/score');
const root = path.join(__dirname,'..');
const grid = Mesh.compile({grid:[3,3,36]});

test('one CC steers all four gestures clockwise, independently of velocity and mode changes', () => {
  const p = new G.Player(grid,()=>{});
  const left = [36,39,42], top = [36,37,38], right = [38,41,44], bottom = [42,43,44];
  for (const [cc,target,column,sweep] of [[0,41,bottom,left],[32,43,left,top],
      [64,39,top,right],[96,37,right,bottom]]) {
    p.control(25,cc);
    assert.equal(p.settings.direction,cc*360/128);
    for (const mode of [1,3,4,5]) {
      p.control(20,mode);
      for (const velocity of [1,97,127]) {
        const frames = G.plan(grid,mode === 1 || mode === 5 ? 0 : 40,velocity,p.settings);
        if (mode === 1 || mode === 5) assert.deepEqual(frames[0],mode===1 ? column : sweep);
        else assert.deepEqual(frames[1],[target]);
        if (mode === 3) assert.equal(frames.length,G.reach(velocity)+1);
      }
    }
    for (const mode of [0,2]) {
      p.control(20,mode);
      assert.deepEqual(G.plan(grid,40,97,p.settings),G.plan(grid,40,97,{mode}));
    }
  }
  for (let cc=0;cc<128;cc++) {
    p.control(25,cc);
    assert.equal(G.directionLabel(p.settings.direction),'CC 25 = '+cc);
  }
  p.control(25,128);
  assert.equal(p.settings.direction,357);
});

test('rotated bands preserve the selected cell, pitch extremes, diagonals and symmetry', () => {
  const rectangle = Mesh.compile({grid:[4,2,36]});
  assert.deepEqual(G.plan(rectangle,0,1,{mode:5,direction:90}),[[36,37,38,39],[40,41,42,43]]);
  assert.deepEqual(G.plan(rectangle,127,1,{mode:1,direction:270}),[[36,40]]);
  assert.deepEqual(G.plan(rectangle,0,1,{mode:5,direction:45}),[[36],[37,40],[38,41],[39,42],[43]]);
  const rooms = Mesh.compile(require('../examples/two-rooms.mesh.json'));
  for (const mesh of [rectangle,rooms]) {
    for (let direction=0; direction<180; direction+=7) {
      const settings = {mode:5,direction};
      const frames = G.plan(mesh,0,1,settings);
      assert.deepEqual(frames.flat().sort((a,b)=>a-b),mesh.cells.map(c=>c.note));
      assert.deepEqual(G.plan(mesh,0,1,{mode:5,direction:direction+180}),frames.slice().reverse());
      for (const c of mesh.cells) {
        const pitch = G.pitchForCell(mesh,c.note,settings);
        assert.ok(G.plan(mesh,pitch,1,settings)[0].includes(c.note));
      }
    }
  }
});

test('Column is parallel to the arrow for MIDI and mouse input, including both diagonals', () => {
  assert.equal(G.heading({mode:1}),90);
  assert.deepEqual(G.plan(grid,0,96,{mode:1}),[[36,39,42]]);
  for (const [direction,expected] of [[0,[39,40,41]],[45,[36,40,44]],[90,[37,40,43]],[135,[38,40,42]]]) {
    for (const angle of [direction,direction+180]) {
      const s = {mode:1,direction:angle};
      const pitch = G.pitchForCell(grid,40,s);
      assert.deepEqual(G.plan(grid,pitch,96,s),[expected]);
      assert.deepEqual(G.plan(grid,64,96,s),[expected]);
    }
  }
});

test('fixed rays stop at an uneven edge and walks can turn at it', () => {
  const m = Mesh.compile({cells:[
    {note:1,points:[[0,0],[1,0],[1,1],[0,1]]},
    {note:2,points:[[0,1],[1,1],[1,2],[0,2]]},
    {note:3,points:[[1,1],[2,1],[2,2.1],[1,2.1]]}
  ]});
  assert.deepEqual(G.plan(m,1,33,{mode:4}),[[1],[2],[3]]);
  assert.deepEqual(G.plan(m,1,33,{mode:4,direction:90}),[[1],[2]]);
  assert.deepEqual(G.plan(m,1,9,{mode:3,direction:90,seed:7}),[[1],[2],[3]]);
  const diagonal = G.plan(grid,36,97,{mode:4,direction:45}).flat();
  assert.equal(diagonal.length,5);
  assert.equal(diagonal.at(-1),44);
});

test('CC changes steer new voices only and retain the velocity brightness mapping', () => {
  const p = new G.Player(grid,()=>{});
  p.control(23,127);
  p.control(20,5);
  p.control(25,32);
  p.note(0,51);
  p.control(25,64);
  p.note(0,117);
  assert.deepEqual(p.voices[0].frames[1],[39,40,41]);
  assert.deepEqual(p.voices[1].frames[1],[37,40,43]);
  assert.deepEqual(p.voices.map(v=>v.level),[51,117]);
  p.control(20,1);
  p.note(0,62);
  p.control(25,0);
  p.note(0,0);
  assert.equal(p.voices.length,2);
});

const script = patch => patch.patcher.boxes.find(b=>b.box.id==='screen').box.textfile.text;
function runtime(source) {
  const stored = [];
  const ctx = vm.createContext({mgraphics:{init(){},redraw(){}},
    outlet:(i,v)=>{ if (i===1) stored.push(v); }});
  vm.runInContext(source,ctx);
  return {ctx,stored,direction:()=>vm.runInContext('player.settings.direction',ctx)};
}

test('Max compass saves manual degrees, excludes clip overrides and restores Auto on old Sets', () => {
  const source = script(build.device());
  const project = JSON.parse(fs.readFileSync(path.join(root,'tesser_mesh/patchers/tesser_mesh.maxpat')));
  assert.equal(script(project),source);
  const a = runtime(source), b = runtime(source);
  a.ctx.onclick(556,132,1,0,0);
  a.ctx.ondrag(556,132,0);
  assert.equal(a.direction(),90);
  a.ctx.onclick(556,116,1,0,1);
  a.ctx.ondrag(556,115,1);
  a.ctx.ondrag(556,115,0);
  a.ctx.control(25,96);
  assert.equal(a.direction(),270);
  a.ctx.onclick(480,40);
  b.ctx.recall(...a.stored.at(-1));
  assert.equal(b.direction(),91);
  b.ctx.onclick(488,143);
  assert.equal(b.direction(),null);
  const old = {layout:{grid:[3,3,36]},settings:{mode:4,rate:64,trail:32,level:112,seed:7},velocity:96};
  a.ctx.recall(1,'m'+encodeURIComponent(JSON.stringify(old)));
  assert.equal(a.direction(),null);
  a.ctx.note(40,33);
  assert.equal(vm.runInContext('player.voices[0].frames[1][0]',a.ctx),43);
});

test('an exported device can start at fixed zero degrees without changing the original', () => {
  const template = build.device();
  const bytes = exportDevice(template,{grid:[3,3,36]},0);
  const patch = JSON.parse(Buffer.from(bytes).subarray(32,-1));
  const exported = runtime(script(patch));
  exported.ctx.recall(0);
  assert.equal(exported.direction(),0);
  assert.equal(runtime(script(template)).direction(),null);
  assert.ok(score(true).equals(fs.readFileSync(path.join(root,'examples/Compass.mid'))));
});
