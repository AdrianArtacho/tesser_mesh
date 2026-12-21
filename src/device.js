// Embedded v8ui. The patch routes parsed notes, CCs and Live clock changes here.
inlets = 1;
outlets = 3;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const factory = /*DEFAULT_LAYOUT*/ {grid:[8,8,36]};
const player = new Gestures.Player(Mesh.compile(factory), (n,v) => {
  outlet(0, [v ? 144 : 128,n,v]);
  mgraphics.redraw();
});
let clockTime = Date.now(), previousPlay = 0, velocity = 96;
let hover = null, pressed = null, dragField = null, report = '', lastInput = '';
let stored = '', edited = {...player.settings};

function bang() {
  const now = Date.now();
  player.advance(now-clockTime);
  clockTime = now;
}
function tempo(value) {
  bang();
  if (value > 0) player.bpm = value;
  mgraphics.redraw();
}
function playing(value) {
  if (previousPlay && !value) blackout();
  previousPlay = value;
}
function blackout() {
  player.clear();
  pressed = null;
  lastInput = '';
  mgraphics.redraw();
}
function note(pitch,vel) {
  triggerNote(pitch,vel,'midi');
}
function triggerNote(pitch,vel,source) {
  bang();
  if (vel) {
    const s = player.settings;
    const valid = [1,5].includes(s.mode) || player.mesh.byNote.has(pitch);
    lastInput = valid ? 'Note ' + pitch + '   /   v ' + vel : 'Unmapped ' + pitch;
    report = '';
  }
  player.note(pitch,vel,source);
  mgraphics.redraw();
}
function control(cc,value) {
  if (cc === 120 || cc === 123) return blackout();
  player.control(cc,value);
  mgraphics.redraw();
}

// Store short, symbol-safe chunks in one Live Blob parameter. CC playback
// does not write to the undo history or replace the panel's saved defaults.
function packState(mesh) {
  const json = JSON.stringify({layout:Mesh.serialize(mesh), settings:edited, velocity});
  const chunks = encodeURIComponent(json).match(/.{1,220}/g);
  if (chunks.length > 2000) throw new Error('Mesh too large to store');
  return [1,...chunks.map(s => 'm'+s)];
}
function publish(chunks) {
  stored = chunks.join(' ');
  outlet(1,chunks);
}
function recall(version,...chunks) {
  const key = [version,...chunks].join(' ');
  if (key === stored) return;
  try {
    let state;
    if (version === 0) state = {layout:factory,settings:Gestures.defaults,velocity:96};
    else if (version === 1) state = JSON.parse(decodeURIComponent(chunks.map(s => s.slice(1)).join('')));
    else throw new Error('Unknown mesh state');
    const mesh = Mesh.compile(state.layout);
    blackout();
    stored = key;
    player.mesh = mesh;
    hover = null;
    player.settings = {...state.settings};
    edited = {...state.settings};
    velocity = state.velocity;
    report = '';
    mgraphics.redraw();
  } catch (e) { showError(e); }
}
function showError(e) {
  report = String(e.message).slice(0,52);
  error('tesser_mesh: '+e.message+'\n');
  mgraphics.redraw();
}
function install(data) {
  const mesh = Mesh.compile(data);
  const chunks = packState(mesh);
  blackout();
  hover = null;
  player.mesh = mesh;
  report = '';
  publish(chunks);
  mgraphics.redraw();
}
function loadmesh(path) {
  try {
    const file = new File(path,'read');
    if (!file.isopen) throw new Error('Cannot open mesh');
    let text;
    try {
      if (file.eof > 1048576) throw new Error('File exceeds 1 MiB');
      text = file.readstring(file.eof);
    } finally { file.close(); }
    install(JSON.parse(text.replace(/^\uFEFF/,'')));
  } catch (e) { showError(e); }
}

const g = mgraphics;
const ink = [0.055,0.082,0.106], panel = [0.135,0.18,0.218], textColor = [0.92,0.95,0.96];
const mint = [0.46,0.89,0.76], quiet = [0.61,0.69,0.74], warm = [1,0.79,0.39];
const fields = ['rate','trail','level','seed','velocity'];
const fieldNames = ['Step  21','Trail  22','Level  23','Seed  24','Test vel'];
const hints = ['Hold a note to light its cell','Hold a pitch from left to right',
  'Velocity sets the number of rings','Velocity sets the number of steps',
  'Velocity sets the angle clockwise','Pitch sets the first column'];
function rect(x,y,w,h,color) {
  g.set_source_rgba(...color,1);
  g.rectangle(x,y,w,h);
  g.fill();
}
function label(str,x,y,size,color,center) {
  g.select_font_face('Arial');
  g.set_font_size(size);
  g.set_source_rgba(...color,1);
  g.move_to(x-(center ? g.text_measure(String(str))[0]*0.5 : 0),y);
  g.show_text(String(str));
}
function transform() {
  const m = player.mesh, scale = Math.min(196/m.width,151/m.height);
  return {scale, x:106-(m.minX+m.width/2)*scale, y:84-(m.minY+m.height/2)*scale};
}
function paint() {
  rect(0,0,600,169,ink);
  const mesh = player.mesh, s = player.settings, view = transform();
  const hovered = mesh.byNote.get(hover);
  for (const c of mesh.cells) {
    const v = player.levels[c.note]/127;
    const color = v ? [0.3+0.7*v,0.26+0.6*v,0.18+0.35*v] :
      hover === c.note ? mint : hovered && hovered.neighbors.includes(c.note) ? [0.2,0.44,0.42] : panel;
    const [p,...others] = c.points;
    g.move_to(view.x+p[0]*view.scale,view.y+p[1]*view.scale);
    for (const [x,y] of others) g.line_to(view.x+x*view.scale,view.y+y*view.scale);
    g.close_path();
    g.set_source_rgba(...color,1);
    g.fill_preserve();
    g.set_source_rgba(...ink,1);
    g.set_line_width(1.25);
    g.stroke();
  }
  label('TESSER  /  MESH',216,20,12,mint);
  label(mesh.name.slice(0,18)+'   ·   '+mesh.cells.length,343,20,11,textColor);
  label(Math.round(player.bpm)+' bpm',558,20,10,quiet,true);
  Gestures.modes.forEach((mode,i) => {
    const x = 216+63*i;
    rect(x,31,60,23,i === s.mode ? mint : panel);
    label(mode,x+30,46,11,i === s.mode ? ink : textColor,true);
  });
  const info = hovered ? 'Cell '+hover+'   /   '+hovered.neighbors.length+' neighbours' : hints[s.mode];
  label(report || info,216,70,10.5,report ? warm : quiet);
  if (!report) label(lastInput,532,70,10.5,warm,true);
  const values = ['1/'+Gestures.division(s.rate),s.trail>>5,s.level,s.seed || 'Free',velocity];
  fields.forEach((key,i) => {
    const x = 216+i*76;
    rect(x,80,72,37,panel);
    label(fieldNames[i],x+36,93,10,quiet,true);
    label(values[i],x+36,109,13,textColor,true);
    rect(x,115,72*(i===4 ? velocity : s[key])/127,2,mint);
  });
  rect(216,130,89,26,panel);
  rect(310,130,68,26,panel);
  rect(507,130,85,26,panel);
  label('Import JSON',260,147,11,textColor,true);
  label('Grid 8×8',344,147,11,textColor,true);
  label('Mode   CC 20 = '+s.mode,442,147,10,quiet,true);
  label('Blackout',550,147,11,warm,true);
}
function cellAt(x,y) {
  const t = transform();
  const c = player.mesh.cells.find(c => Mesh.contains(c,(x-t.x)/t.scale,(y-t.y)/t.scale));
  return c ? c.note : null;
}
function onidle(x,y) {
  const value = x<210 ? cellAt(x,y) : null;
  if (hover !== value) { hover = value; mgraphics.redraw(); }
}
function onidleout() {
  hover = null;
  mgraphics.redraw();
}
function onclick(x,y) {
  if (x<210) {
    const c = player.mesh.byNote.get(cellAt(x,y));
    if (!c) return;
    pressed = [1,5].includes(player.settings.mode) ?
      Math.floor(128*(c.band+0.5)/player.mesh.bands.length) : c.note;
    triggerNote(pressed,velocity,'mouse');
  } else if (x>=216 && x<593 && y>=31 && y<54) {
    edited.mode = player.settings.mode = Math.floor((x-216)/63);
    publish(packState(player.mesh));
  } else if (x>=216 && x<593 && y>=80 && y<118) {
    dragField = Math.floor((x-216)/76);
    adjust(x);
  } else if (y>=130 && y<=156) {
    if (x>=216 && x<=305) outlet(2,'bang');
    if (x>=310 && x<=378) install(Mesh.grid());
    if (x>=507 && x<=592) blackout();
  }
  mgraphics.redraw();
}
function adjust(x) {
  const value = Math.max(0,Math.min(127,Math.round((x-216-dragField*76)*127/71)));
  if (dragField === 4) velocity = Math.max(1,value);
  else edited[fields[dragField]] = player.settings[fields[dragField]] = value;
  mgraphics.redraw();
}
function ondrag(x,y,button) {
  if (dragField !== null) {
    if (button) adjust(x);
    else { dragField = null; publish(packState(player.mesh)); }
  }
  if (!button && pressed !== null) {
    triggerNote(pressed,0,'mouse');
    pressed = null;
  }
}
