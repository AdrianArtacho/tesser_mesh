(() => {
  const $ = id => document.getElementById(id);
  const svg = tag => document.createElementNS('http://www.w3.org/2000/svg',tag);
  const player = new Gestures.Player(Mesh.compile(Mesh.grid()), () => {dirty = true;});
  let dirty = true, selected = 63, velocity = 96, editing = false, anchor = null;
  let labels = true, custom = null, last = performance.now(), paths = [];
  const hints = [
    'Hold a cell. Velocity controls how brightly it lights.',
    'Hold a band parallel to the arrow. Pitch selects its position and velocity sets brightness.',
    'Each step spreads one edge farther. Velocity sets the maximum number of rings.',
    'Velocity sets the number of steps. Set Seed to zero for a fresh walk every time.',
    'Velocity sets the direction clockwise from the right. The ray follows connected cells.',
    'Pitch selects the first band. Light travels along the arrow at the selected step rate.'
  ];
  const fields = [
    ['velocity','Velocity',1,127,velocity,v=>v],
    ['rate','Step',0,127,64,v=>'1/'+Gestures.division(v)],
    ['trail','Trail',0,127,32,v=>v>>5],
    ['level','Level',0,127,112,v=>v],
    ['seed','Seed',0,127,7,v=>v||'Free'],
    ['bpm','Tempo',40,200,120,v=>v+' bpm']
  ];
  fields.forEach(([key,name,min,max,value,fmt]) => {
    const label = document.createElement('label');
    label.className = 'field';
    label.textContent = name;
    const input = document.createElement('input'), output = document.createElement('output');
    Object.assign(input,{type:'range',min,max,value,id:key});
    const index = Gestures.controls.indexOf(key);
    if (index >= 0) label.title = 'CC '+(20+index);
    output.htmlFor = key;
    output.value = fmt(value);
    input.oninput = () => {
      const v = +input.value;
      output.value = fmt(v);
      if (key === 'velocity') velocity = v;
      else if (key === 'bpm') player.bpm = v;
      else player.control(20+index,v);
      info();
    };
    label.append(input,output);
    $('fields').append(label);
  });

  function setDirection(degrees) {
    player.settings.direction = degrees;
    info();
  }
  $('auto').onclick = () => setDirection(player.settings.direction == null ? +$('direction').value : null);
  $('direction').oninput = e => setDirection(+e.target.value);
  $('degrees').onchange = e => {
    const value = e.target.valueAsNumber;
    if (Number.isInteger(value)) setDirection((value%360+360)%360);
    else info();
  };
  function aim(e) {
    const box = $('dial').getBoundingClientRect();
    const x = e.clientX-box.left-box.width/2, y = e.clientY-box.top-box.height/2;
    const degrees = Gestures.dialAngle(x,y);
    if (degrees != null) setDirection(degrees);
  }
  $('dial').onpointerdown = e => {
    if (e.button !== 0) return;
    $('dial').setPointerCapture(e.pointerId);
    aim(e);
  };
  $('dial').onpointermove = e => { if ($('dial').hasPointerCapture(e.pointerId)) aim(e); };
  function pitch() {
    return Gestures.pitchForCell(player.mesh,selected,player.settings);
  }
  function info() {
    const m = player.mesh, s = player.settings, cell = m.byNote.get(selected);
    $('detail').textContent = 'Cell '+selected+'   ·   Neighbours   '+(cell.neighbors.join('  ') || 'none');
    $('title').textContent = m.name;
    $('stats').textContent = m.cells.length+' cells   /   '+m.cells.reduce((n,c)=>n+c.neighbors.length,0)/2+' links';
    $('cc').textContent = 'CC 20 = '+s.mode;
    const degrees = s.direction ?? Gestures.heading(s,velocity);
    const auto = s.direction == null;
    $('directionCC').textContent = Gestures.directionLabel(s.direction);
    $('heading').classList.toggle('inactive',!Gestures.directional(s.mode));
    $('heading').title = Gestures.directional(s.mode) ? 'Clockwise from right · 0° → 90° ↓ 180° ← 270° ↑' :
      'Direction applies to Column, Walk, Ray and Sweep';
    $('auto').setAttribute('aria-pressed',String(auto));
    $('direction').value = Math.round(degrees ?? 0);
    $('degrees').value = degrees == null ? '' : Math.round(degrees);
    $('arrow').style.display = degrees == null ? 'none' : '';
    $('arrow').setAttribute('transform','rotate('+(degrees ?? 0)+')');
    let hint = hints[s.mode];
    if (s.mode === 3 && !auto) hint = 'Walk starts along the arrow, then favours that direction. Velocity sets the step count.';
    if (s.mode === 4 && !auto) hint = 'The ray follows the arrow until blocked. Auto lets velocity steer each note again.';
    $('hint').textContent = hint;
    $('play').textContent = (s.mode<2?'Hold ':'Play ')+pitch();
    const distance = Gestures.reach(velocity);
    $('result').textContent = ['Point','Column',distance === 1 ? '1 ring' : distance+' rings max',
      distance === 1 ? '1 step' : distance+' steps',Math.round(degrees)+'°','Sweep'][s.mode]+
      '  ·  Note '+pitch()+'  ·  v '+velocity;
    $('guide').textContent = editing ? (anchor === null ? 'Select the first cell of a link' :
      'Select a neighbour to add or remove a link with '+anchor) : 'Click a cell to play · Shift-click to inspect';
    $('edit').textContent = editing ? 'Done' : 'Edit links';
    $('edit').setAttribute('aria-pressed',String(editing));
    [...$('modes').children].forEach((b,i) => b.setAttribute('aria-pressed',String(s.mode === i)));
    dirty = true;
  }
  Gestures.modes.forEach((mode,i) => {
    const button = document.createElement('button');
    button.textContent = mode;
    button.onclick = () => { player.control(20,i); info(); };
    $('modes').append(button);
  });
  function playable(element,handler) {
    let n = null;
    const down = e => { if (n === null) n = handler(e); };
    const up = () => { if (n !== null) player.note(n,0,'preview'); n = null; };
    element.onpointerdown = e => {
      if (e.button !== 0) return;
      element.setPointerCapture(e.pointerId);
      down(e);
    };
    element.onpointerup = element.onpointercancel = element.onlostpointercapture = up;
    element.onkeydown = e => {
      if (['Enter',' '].includes(e.key)) { e.preventDefault(); if (!e.repeat) down(e); }
    };
    element.onkeyup = e => { if (['Enter',' '].includes(e.key)) up(); };
    element.onblur = up;
  }
  function fire() {
    const n = pitch();
    player.note(n,velocity,'preview');
    return n;
  }
  function select(n,e) {
    selected = n;
    $('status').textContent = '';
    if (editing) {
      if (anchor === null) anchor = n;
      else {
        if (n !== anchor) {
          const layout = Mesh.serialize(player.mesh);
          const index = layout.edges.findIndex(pair => pair.includes(n) && pair.includes(anchor));
          if (index >= 0) layout.edges.splice(index,1);
          else layout.edges.push([anchor,n]);
          player.mesh = Mesh.compile(layout);
          $('status').textContent = (index>=0?'Removed ':'Added ')+anchor+' ↔ '+n+'. Export the mesh to keep changes.';
          remember();
        }
        anchor = null;
      }
    }
    info();
    return editing || e.shiftKey ? null : fire();
  }

  // An area centroid can lie outside an L-shaped or crescent-shaped cell.
  // Place its label at an interior point with room for the digits.
  function labelPosition(c,unit) {
    let best = {x:c.x,y:c.y,size:0};
    function test(x,y) {
      if (!Mesh.contains(c,x,y)) return;
      let r = Infinity;
      c.points.forEach(([u,v],i,points) => {
        const [p,q] = points[(i+1)%points.length];
        const dx = p-u, dy = q-v;
        const t = Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy || 1)));
        r = Math.min(r,Math.hypot(u+t*dx-x,v+t*dy-y));
      });
      const size = Math.min(unit*0.24,r*(c.note>=100 ? 0.8 : 1.05));
      if (size>best.size) best = {x,y,size};
    }
    test(c.x,c.y);
    for (let i=1; i<20 && best.size<unit*0.24; i++) {
      for (let j=1; j<20; j++) test(c.left+i*(c.right-c.left)/20,c.top+j*(c.bottom-c.top)/20);
    }
    return best;
  }
  function draw() {
    const m = player.mesh, canvas = $('canvas');
    const unit = Math.sqrt(m.width*m.height/m.cells.length);
    canvas.setAttribute('viewBox',[m.minX-0.03*unit,m.minY-0.03*unit,m.width+0.06*unit,m.height+0.06*unit].join(' '));
    canvas.replaceChildren();
    paths = m.cells.map(c => {
      const polygon = svg('polygon'), text = svg('text');
      polygon.setAttribute('points',c.points.map(p=>p.join(',')).join(' '));
      polygon.setAttribute('tabindex','0');
      polygon.setAttribute('role','button');
      polygon.setAttribute('aria-label','Cell '+c.note);
      playable(polygon,e => select(c.note,e));
      const position = labelPosition(c,unit);
      text.setAttribute('x',position.x);
      text.setAttribute('y',position.y);
      text.setAttribute('font-size',position.size);
      text.textContent = c.note;
      canvas.append(polygon,text);
      return {n:c.note,polygon,text};
    });
    info();
  }
  function repaint() {
    let count = 0;
    const neighbors = player.mesh.byNote.get(selected).neighbors;
    for (const {n,polygon,text} of paths) {
      const v = player.levels[n]/127;
      if (v) count++;
      const color = v ? 'rgb('+(80+175*v)+','+(67+149*v)+','+(44+90*v)+')' :
        n===selected?'#89eaca':neighbors.includes(n)?'#265451':'#22323e';
      polygon.setAttribute('fill',color);
      text.style.fill = n===selected || v>0.42 ? '#10211f' : '#c1d3d9';
      text.style.display = labels ? '' : 'none';
    }
    $('count').textContent = count+' lit   /   '+player.voices.length+' active';
    dirty = false;
  }
  function loop(now) {
    player.advance(now-last);
    last = now;
    if (dirty) repaint();
    requestAnimationFrame(loop);
  }
  function remember() {
    custom = Mesh.serialize(player.mesh);
    if (!$('custom')) {
      const option = new Option('Custom','custom');
      option.id = 'custom';
      $('preset').add(option);
    }
    $('preset').value = 'custom';
  }
  function load(data) {
    const m = Mesh.compile(data);
    player.clear();
    player.mesh = m;
    selected = m.byNote.has(selected) ? selected : m.cells[0].note;
    editing = false;
    anchor = null;
    $('status').textContent = '';
    draw();
  }
  $('preset').onchange = e => load({grid:Mesh.grid(),iris:iris(),custom}[e.target.value]);
  $('numbers').onclick = () => {
    labels = !labels;
    $('numbers').setAttribute('aria-pressed',String(labels));
    dirty = true;
  };
  $('edit').onclick = () => { player.clear(); editing = !editing; anchor = null; info(); };
  $('clear').onclick = () => player.clear();
  $('load').onclick = () => $('file').click();
  $('file').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      if (file.size>1048576) throw new Error('File exceeds 1 MiB');
      load(JSON.parse(await file.text()));
      remember();
    } catch (error) { $('status').textContent = error.message; }
    e.target.value = '';
  };
  function download(data,type,extension) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data],{type}));
    a.download = (player.mesh.name.replace(/[^\w-]/g,'-')||'layout')+extension;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  $('export').onclick = () => download(JSON.stringify(Mesh.serialize(player.mesh)),'application/json','.mesh.json');
  if (window.deviceTemplate) {
    $('device').hidden = false;
    $('device').onclick = () => download(exportDevice(window.deviceTemplate,Mesh.serialize(player.mesh),player.settings.direction),
      'application/octet-stream','.amxd');
  }
  playable($('play'),fire);
  window.addEventListener('blur',()=>player.clear());
  if (window.initialLayout) {
    selected = 37;
    load(window.initialLayout);
    remember();
  } else draw();
  requestAnimationFrame(loop);
})();
