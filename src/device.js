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
let hover = null, pressed = null, dragField = null, report = '', lastInput = '', lastVelocity = null;
let aiming = null, overDial = false;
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
  lastVelocity = null;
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
    lastVelocity = valid ? vel : null;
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
    player.settings = {...Gestures.defaults,...state.settings};
    edited = {...player.settings};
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
const hints = ['Hold a note to light its cell','Hold a band parallel to the arrow',
  'Velocity sets the number of rings','Velocity sets the number of steps',
  'Velocity sets the angle clockwise','Pitch selects the starting band'];
const dial = {x:556,y:116,r:16};
const editorButton = {x:497,y:5,w:95,h:21};
let overEditor = false;
function onEditor(x,y) {
  const b = editorButton;
  return x>=b.x && x<b.x+b.w && y>=b.y && y<b.y+b.h;
}
function drawEditorButton() {
  const {x,y,w,h} = editorButton;
  const color = overEditor ? ink : mint;
  rect(x,y,w,h,overEditor ? mint : panel);
  label('Layout editor',x+39,y+14,11,color,true);
  g.set_line_width(1.3);
  g.move_to(x+77,y+14);
  g.line_to(x+84,y+7);
  g.move_to(x+77,y+7);
  g.line_to(x+84,y+7);
  g.line_to(x+84,y+14);
  g.stroke();
}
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
function compass(s) {
  const {x,y,r} = dial;
  const active = Gestures.directional(s.mode);
  const degrees = s.direction ?? Gestures.heading(s,lastVelocity ?? velocity);
  const color = active ? mint : quiet;
  rect(520,80,72,76,panel);
  label('Direction 25',x,92,10,active ? textColor : quiet,true);
  g.set_source_rgba(...quiet,1);
  g.set_line_width(1);
  g.arc(x,y,r,0,2*Math.PI);
  g.stroke();
  for (const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]) {
    rect(x+a*r-1,y+b*r-1,2,2,quiet);
  }
  if (degrees != null) {
    const rad = degrees*Math.PI/180, dx = Math.cos(rad), dy = Math.sin(rad);
    g.set_source_rgba(...color,1);
    g.set_line_width(2);
    g.move_to(x-8*dx,y-8*dy);
    g.line_to(x+11*dx,y+11*dy);
    g.stroke();
    g.move_to(x+5*dx+5*dy,y+5*dy-5*dx);
    g.line_to(x+11*dx,y+11*dy);
    g.line_to(x+5*dx-5*dy,y+5*dy+5*dx);
    g.stroke();
  }
  label(degrees == null ? '—' : Math.round(degrees)+'°',x,149,12,color,true);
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
  g.set_font_size(11);
  let name = mesh.name;
  while (name && g.text_measure(name+'…')[0]>80) name = name.slice(0,-1);
  label(name+(name===mesh.name ? '' : '…')+'  ·  '+mesh.cells.length,327,20,11,textColor);
  label(Math.round(player.bpm)+' bpm',466,20,10,quiet,true);
  drawEditorButton();
  Gestures.modes.forEach((mode,i) => {
    const x = 216+63*i;
    rect(x,31,60,23,i === s.mode ? mint : panel);
    label(mode,x+30,46,11,i === s.mode ? ink : textColor,true);
  });
  const hint = s.mode === 4 && s.direction != null ? 'Ray follows Direction' : hints[s.mode];
  const info = overDial || aiming ? Gestures.directionLabel(s.direction)+'   ·   Shift-drag for 1°' :
    hovered ? 'Cell '+hover+'   /   '+hovered.neighbors.length+' neighbours' : hint;
  label(report || 'CC 20 = '+s.mode+'   ·   '+info,216,70,10.5,report ? warm : quiet);
  if (!report) label(lastInput,532,70,10.5,warm,true);
  const values = ['1/'+Gestures.division(s.rate),s.trail>>5,s.level,s.seed || 'Free',velocity];
  fields.forEach((key,i) => {
    const x = 216+i*60;
    rect(x,80,56,37,panel);
    label(fieldNames[i],x+28,93,10,quiet,true);
    label(values[i],x+28,109,13,textColor,true);
    rect(x,115,56*(i===4 ? velocity : s[key])/127,2,mint);
  });
  rect(216,130,89,26,panel);
  rect(310,130,68,26,panel);
  rect(383,130,72,26,panel);
  rect(460,130,56,26,s.direction == null ? mint : panel);
  label('Import JSON',260,147,11,textColor,true);
  label('Grid 8×8',344,147,11,textColor,true);
  label('Blackout',419,147,11,warm,true);
  label('Auto dir',488,147,11,s.direction == null ? ink : textColor,true);
  compass(s);
}
function cellAt(x,y) {
  const t = transform();
  const c = player.mesh.cells.find(c => Mesh.contains(c,(x-t.x)/t.scale,(y-t.y)/t.scale));
  return c ? c.note : null;
}
function onidle(x,y) {
  const value = x<210 ? cellAt(x,y) : null;
  const over = x>=520 && x<592 && y>=80 && y<=156;
  const editor = onEditor(x,y);
  if (hover !== value || overDial !== over || overEditor !== editor) {
    hover = value;
    overDial = over;
    overEditor = editor;
    mgraphics.redraw();
  }
}
function onidleout() {
  hover = null;
  overDial = false;
  overEditor = false;
  mgraphics.redraw();
}
function onclick(x,y,button,cmd,shift) {
  if (onEditor(x,y)) {
    max.message('launchbrowser','https://adrianartacho.github.io/tesser_mesh/');
    return;
  } else if (x<210) {
    const c = player.mesh.byNote.get(cellAt(x,y));
    if (!c) return;
    pressed = Gestures.pitchForCell(player.mesh,c.note,player.settings);
    triggerNote(pressed,velocity,'mouse');
  } else if (x>=216 && x<593 && y>=31 && y<54) {
    edited.mode = player.settings.mode = Math.floor((x-216)/63);
    publish(packState(player.mesh));
  } else if (x>=520 && x<592 && y>=80 && y<=156) {
    aiming = {y,shift,start:Math.round(player.settings.direction ??
      Gestures.heading(player.settings,lastVelocity ?? velocity) ?? 0)};
    aim(x,y);
  } else if (x>=216 && x<516 && y>=80 && y<118) {
    dragField = Math.floor((x-216)/60);
    adjust(x);
  } else if (y>=130 && y<=156) {
    if (x>=216 && x<=305) outlet(2,'bang');
    if (x>=310 && x<=378) install(Mesh.grid());
    if (x>=383 && x<=455) blackout();
    if (x>=460 && x<516) {
      edited.direction = player.settings.direction = null;
      publish(packState(player.mesh));
    }
  }
  mgraphics.redraw();
}
function aim(x,y) {
  const degrees = aiming.shift ? (Math.round(aiming.start+aiming.y-y)%360+360)%360 :
    Gestures.dialAngle(x-dial.x,y-dial.y);
  if (degrees == null) return;
  edited.direction = player.settings.direction = degrees;
  mgraphics.redraw();
}
function adjust(x) {
  const value = Math.max(0,Math.min(127,Math.round((x-216-dragField*60)*127/55)));
  if (dragField === 4) { velocity = Math.max(1,value); lastVelocity = null; }
  else edited[fields[dragField]] = player.settings[fields[dragField]] = value;
  mgraphics.redraw();
}
function ondrag(x,y,button) {
  if (aiming) {
    if (button) aim(x,y);
    else { aiming = null; publish(packState(player.mesh)); }
  }
  if (dragField !== null) {
    if (button) adjust(x);
    else { dragField = null; publish(packState(player.mesh)); }
  }
  if (!button && pressed !== null) {
    triggerNote(pressed,0,'mouse');
    pressed = null;
  }
}
