{
    "patcher": {
        "fileversion": 1,
        "appversion": {
            "major": 9,
            "minor": 1,
            "revision": 5,
            "architecture": "x64",
            "modernui": 1
        },
        "classnamespace": "box",
        "rect": [ 134.0, 172.0, 600.0, 169.0 ],
        "openrect": [ 0.0, 0.0, 600.0, 169.0 ],
        "openrectmode": 0,
        "openinpresentation": 1,
        "devicewidth": 600.0,
        "description": "Play spatial gestures on a MIDI-addressed mesh.",
        "boxes": [
            {
                "box": {
                    "id": "input",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 1,
                    "outlettype": [ "int" ],
                    "patching_rect": [ 24.0, 20.0, 50.0, 22.0 ],
                    "text": "midiin"
                }
            },
            {
                "box": {
                    "id": "parse",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 8,
                    "outlettype": [ "", "", "", "int", "int", "", "int", "" ],
                    "patching_rect": [ 24.0, 55.0, 105.0, 22.0 ],
                    "text": "midiparse"
                }
            },
            {
                "box": {
                    "id": "notes",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 1,
                    "outlettype": [ "" ],
                    "patching_rect": [ 24.0, 94.0, 92.0, 22.0 ],
                    "text": "prepend note"
                }
            },
            {
                "box": {
                    "id": "cc",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 1,
                    "outlettype": [ "" ],
                    "patching_rect": [ 122.0, 94.0, 107.0, 22.0 ],
                    "text": "prepend control"
                }
            },
            {
                "box": {
                    "id": "init",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 1,
                    "outlettype": [ "" ],
                    "patching_rect": [ 250.0, 55.0, 80.0, 22.0 ],
                    "text": "loadmess 1"
                }
            },
            {
                "box": {
                    "id": "timer",
                    "maxclass": "newobj",
                    "numinlets": 2,
                    "numoutlets": 1,
                    "outlettype": [ "bang" ],
                    "patching_rect": [ 250.0, 94.0, 78.0, 22.0 ],
                    "text": "qmetro 12"
                }
            },
            {
                "box": {
                    "id": "live",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 3,
                    "outlettype": [ "bang", "int", "int" ],
                    "patching_rect": [ 363.0, 20.0, 98.0, 22.0 ],
                    "text": "live.thisdevice"
                }
            },
            {
                "box": {
                    "id": "song",
                    "maxclass": "message",
                    "numinlets": 2,
                    "numoutlets": 1,
                    "outlettype": [ "" ],
                    "patching_rect": [ 363.0, 54.0, 94.0, 22.0 ],
                    "text": "path live_set"
                }
            },
            {
                "box": {
                    "id": "path",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 3,
                    "outlettype": [ "", "", "" ],
                    "patching_rect": [ 363.0, 88.0, 84.0, 22.0 ],
                    "text": "live.path"
                }
            },
            {
                "box": {
                    "id": "id0",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 2,
                    "outlettype": [ "bang", "" ],
                    "patching_rect": [ 363.0, 122.0, 50.0, 22.0 ],
                    "text": "t b l"
                }
            },
            {
                "box": {
                    "id": "property0",
                    "maxclass": "message",
                    "numinlets": 2,
                    "numoutlets": 1,
                    "outlettype": [ "" ],
                    "patching_rect": [ 363.0, 155.0, 130.0, 22.0 ],
                    "text": "property tempo"
                }
            },
            {
                "box": {
                    "id": "watch0",
                    "maxclass": "newobj",
                    "numinlets": 2,
                    "numoutlets": 2,
                    "outlettype": [ "", "" ],
                    "patching_rect": [ 363.0, 188.0, 128.0, 22.0 ],
                    "saved_object_attributes": {
                        "_persistence": 0
                    },
                    "text": "live.observer"
                }
            },
            {
                "box": {
                    "id": "update0",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 1,
                    "outlettype": [ "" ],
                    "patching_rect": [ 363.0, 220.0, 117.0, 22.0 ],
                    "text": "prepend tempo"
                }
            },
            {
                "box": {
                    "id": "id1",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 2,
                    "outlettype": [ "bang", "" ],
                    "patching_rect": [ 518.0, 122.0, 50.0, 22.0 ],
                    "text": "t b l"
                }
            },
            {
                "box": {
                    "id": "property1",
                    "maxclass": "message",
                    "numinlets": 2,
                    "numoutlets": 1,
                    "outlettype": [ "" ],
                    "patching_rect": [ 518.0, 155.0, 130.0, 22.0 ],
                    "text": "property is_playing"
                }
            },
            {
                "box": {
                    "id": "watch1",
                    "maxclass": "newobj",
                    "numinlets": 2,
                    "numoutlets": 2,
                    "outlettype": [ "", "" ],
                    "patching_rect": [ 518.0, 188.0, 128.0, 22.0 ],
                    "saved_object_attributes": {
                        "_persistence": 0
                    },
                    "text": "live.observer"
                }
            },
            {
                "box": {
                    "id": "update1",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 1,
                    "outlettype": [ "" ],
                    "patching_rect": [ 518.0, 220.0, 117.0, 22.0 ],
                    "text": "prepend playing"
                }
            },
            {
                "box": {
                    "border": 0,
                    "filename": "none",
                    "id": "screen",
                    "maxclass": "v8ui",
                    "numinlets": 1,
                    "numoutlets": 3,
                    "outlettype": [ "", "", "" ],
                    "parameter_enable": 0,
                    "patching_rect": [ 24.0, 274.0, 600.0, 169.0 ],
                    "presentation": 1,
                    "presentation_rect": [ 0.0, 0.0, 600.0, 169.0 ],
                    "textfile": {
                        "text": "// Plain JavaScript shared by the Max device, browser and tests.\nconst Mesh = (() => {\n  function check(condition, message) {\n    if (!condition) throw new Error(message);\n  }\n\n  function grid(cols = 8, rows = 8, first = 36) {\n    check([cols, rows, first].every(Number.isInteger) && cols > 0 && rows > 0 &&\n      first >= 0 && first + rows * cols <= 128, 'Grid must fit MIDI notes 0–127');\n    const cells = [];\n    for (let y = 0; y < rows; y++) {\n      for (let x = 0; x < cols; x++) {\n        cells.push({note: first + cells.length, points: [[x,y],[x+1,y],[x+1,y+1],[x,y+1]]});\n      }\n    }\n    return {name: cols + ' × ' + rows, cells, columns: cols, tolerance: 0};\n  }\n\n  function polygon(note, points) {\n    check(Array.isArray(points) && points.length >= 3 && points.every(p =>\n      Array.isArray(p) && p.length === 2 && p.every(v => Number.isFinite(v) && Math.abs(v) <= 1e9)),\n      'Invalid polygon at note ' + note);\n    // Area-weighted centre is invariant to extra vertices along an edge.\n    let area = 0, cx = 0, cy = 0;\n    for (let i = 0; i < points.length; i++) {\n      const [x,y] = points[i], [u,v] = points[(i+1) % points.length];\n      const cross = x*v - y*u;\n      area += cross;\n      cx += (x+u)*cross;\n      cy += (y+v)*cross;\n    }\n    check(area !== 0, 'Zero area at note ' + note);\n    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);\n    return {note, points, x: cx/(3*area), y: cy/(3*area), neighbors: [],\n      left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys),\n      winding: Math.sign(area)};\n  }\n\n  function segments(cell) {\n    const edges = [];\n    cell.points.forEach((p, i, ps) => {\n      const q = ps[(i+1) % ps.length];\n      const [x,y] = cell.winding > 0 ? p : q, [u,v] = cell.winding > 0 ? q : p;\n      const len = Math.hypot(u-x,v-y);\n      if (len) edges.push({x,y,u,v,len, dx:(u-x)/len, dy:(v-y)/len});\n    });\n    return edges;\n  }\n\n  // With consistent winding a shared boundary runs in opposite directions.\n  // Compare only the overlapping span so T junctions and split edges work.\n  function matches(a,b,tol) {\n    const dot = a.dx*b.dx + a.dy*b.dy;\n    if (dot > -0.97) return false;\n    const dx = b.x-a.x, dy = b.y-a.y;\n    const start = dx*a.dx + dy*a.dy;\n    const lo = Math.max(0, start + dot*b.len), hi = Math.min(a.len, start);\n    if (hi-lo <= Math.max(1e-9, Math.min(tol, 0.4*Math.min(a.len,b.len)))) return false;\n    const offset = dx*a.dy - dy*a.dx;\n    const slope = (b.dx*a.dy - b.dy*a.dx)/dot;\n    return Math.max(Math.abs(offset+(lo-start)*slope), Math.abs(offset+(hi-start)*slope)) <= tol+1e-9;\n  }\n\n  function infer(cells, tol) {\n    const lines = cells.map(segments), pairs = [];\n    cells.forEach((a,i) => {\n      for (let j = 0; j < i; j++) {\n        const b = cells[j];\n        if (a.right+tol < b.left || a.left > b.right+tol ||\n            a.bottom+tol < b.top || a.top > b.bottom+tol) continue;\n        if (lines[i].some(e => lines[j].some(f => matches(e,f,tol)))) pairs.push([b.note,a.note]);\n      }\n    });\n    return pairs;\n  }\n\n  function compile(data) {\n    check(data && typeof data === 'object', 'Expected a JSON layout');\n    if (data.grid) {\n      check(Array.isArray(data.grid) && [2,3].includes(data.grid.length), 'Expected [columns, rows, first note]');\n      data = grid(...data.grid);\n    }\n    const source = data.cells || data.keys;\n    check(Array.isArray(source) && source.length > 0 && source.length <= 128, 'Expected 1–128 polygons');\n    const byNote = new Map();\n    let count = 0;\n    const cells = source.map(c => {\n      check(c && (!c.shape || c.shape === 'polygon'), 'Use polygon shapes only');\n      const n = c.note === undefined ? c.midiNote : c.note;\n      check(Number.isInteger(n) && n >= 0 && n <= 127 && !byNote.has(n), 'Invalid or duplicate note ' + n);\n      count += Array.isArray(c.points) ? c.points.length : 0;\n      check(count <= 4096, 'Maximum 4096 vertices');\n      const cell = polygon(n,c.points);\n      byNote.set(n,cell);\n      return cell;\n    }).sort((a,b) => a.note-b.note);\n    const minX = Math.min(...cells.map(c => c.left)), minY = Math.min(...cells.map(c => c.top));\n    const width = Math.max(...cells.map(c => c.right))-minX;\n    const height = Math.max(...cells.map(c => c.bottom))-minY;\n    const tolerance = data.tolerance === undefined ? 0.006*Math.min(width,height) : data.tolerance;\n    check(Number.isFinite(tolerance) && tolerance >= 0, 'Invalid tolerance');\n    const edges = data.edges === undefined ? infer(cells,tolerance) : data.edges;\n    check(Array.isArray(edges) && edges.length <= 8128, 'Invalid edge list');\n    for (const pair of edges) {\n      check(Array.isArray(pair) && pair.length === 2 && pair.every(n => byNote.has(n)) &&\n        pair[0] !== pair[1], 'Invalid edge endpoints');\n      const [a,b] = pair.map(n => byNote.get(n));\n      if (!a.neighbors.includes(b.note)) {\n        a.neighbors.push(b.note);\n        b.neighbors.push(a.note);\n      }\n    }\n    const columns = data.columns === undefined ?\n      Math.max(1,Math.min(cells.length,Math.round(Math.sqrt(cells.length*width/height)))) : data.columns;\n    check(Number.isInteger(columns) && columns > 0 && columns <= 128, 'Invalid column count');\n    const bands = Array.from({length:columns}, () => []);\n    for (const c of cells) {\n      c.neighbors.sort((a,b) => a-b);\n      c.band = Math.max(0, Math.min(columns-1,Math.floor((c.x-minX)*columns/width)));\n      bands[c.band].push(c.note);\n    }\n    const name = typeof data.name === 'string' ? data.name.slice(0,48) : 'Custom';\n    return {name, cells, byNote, bands, minX, minY, width, height};\n  }\n\n  // Save the resolved graph. No filename, background image or external lookup is needed.\n  function serialize(mesh) {\n    const edges = [];\n    for (const c of mesh.cells) {\n      for (const n of c.neighbors) if (n > c.note) edges.push([c.note,n]);\n    }\n    return {name: mesh.name, columns: mesh.bands.length,\n      cells: mesh.cells.map(({note,points}) => ({note,points})), edges};\n  }\n\n  // Project centres along the direction of travel. Use the same partition\n  // for opposite headings so a 180° turn reverses even the boundary ties.\n  function bandsAlong(mesh,degrees) {\n    if (!degrees) return mesh.bands;\n    if (degrees >= 180) return bandsAlong(mesh,degrees-180).slice().reverse();\n    const rad = degrees*Math.PI/180;\n    const dx = degrees === 90 ? 0 : Math.cos(rad), dy = Math.sin(rad);\n    const columns = mesh.bands.length;\n    const rows = Math.max(1,Math.round(columns*mesh.height/mesh.width));\n    // At 45° an N × M grid has N + M − 1 distinct diagonals.\n    const span = Math.abs(dx)*(columns-1) + dy*(rows-1);\n    const count = Math.min(128,1+Math.round(span/Math.max(Math.abs(dx),dy)));\n    const bands = Array.from({length:count},()=>[]);\n    const width = Math.abs(dx)*mesh.width + dy*mesh.height;\n    const startX = mesh.minX + (dx < 0 ? mesh.width : 0);\n    for (const c of mesh.cells) {\n      const position = ((c.x-startX)*dx + (c.y-mesh.minY)*dy)/width;\n      const index = Math.max(0,Math.min(count-1,Math.floor(position*count)));\n      bands[index].push(c.note);\n    }\n    return bands;\n  }\n\n  function bandAt(mesh,pitch,bands = mesh.bands) {\n    const pos = Math.min(bands.length-1,Math.floor(pitch*bands.length/128));\n    for (let d=0; d<bands.length; d++) {\n      if (bands[pos-d]?.length) return pos-d;\n      if (bands[pos+d]?.length) return pos+d;\n    }\n  }\n\n  function contains(cell,x,y) {\n    let inside = false;\n    const points = cell.points;\n    for (let i=0, j=points.length-1; i<points.length; j=i++) {\n      const [u,v] = points[i], [s,t] = points[j];\n      if ((v>y) !== (t>y) && x < u+(s-u)*(y-v)/(t-v)) inside = !inside;\n    }\n    return inside;\n  }\n\n  return {grid,compile,serialize,bandsAlong,bandAt,contains};\n})();\n\n\nconst Gestures = ((Mesh) => {\n  const modes = ['Point','Column','Ripple','Walk','Ray','Sweep'];\n  const defaults = {mode:2, rate:64, trail:32, level:112, seed:7, direction:/*DEFAULT_DIRECTION*/ null};\n  const controls = ['mode','rate','trail','level','seed','direction'];\n  const reach = v => 1 + Math.floor((v-1)*16/127);\n  const division = rate => 4 << (rate >> 5);\n  const angle = v => (v-1)*360/128;\n  const directional = mode => [1,3,4,5].includes(mode);\n  const ccAngle = value => Math.round(value*360/128);\n  function directionLabel(degrees) {\n    if (degrees == null) return 'CC 25';\n    const value = Math.round(degrees*128/360)%128;\n    return 'CC 25 ' + (ccAngle(value) === degrees ? '= ' : '≈ ') + value;\n  }\n\n  function dialAngle(x,y) {\n    if (Math.hypot(x,y) < 3) return null;\n    const degrees = Math.atan2(y,x)*180/Math.PI;\n    const nearest = Math.round(degrees/45)*45;\n    return ((Math.abs(nearest-degrees)<5 ? nearest : Math.round(degrees))+360)%360;\n  }\n\n  // Null means Auto, including when restoring a Set made before CC 25.\n  function heading({mode,direction},velocity) {\n    if (!directional(mode)) return null;\n    if (direction != null) return direction;\n    if (mode === 1) return 90;\n    if (mode === 4) return angle(velocity);\n    return mode === 3 ? null : 0;\n  }\n\n  function gestureBands(mesh,settings) {\n    // Column's arrow runs along the lit band. Pitch selects across it.\n    // Sweep's arrow points along the direction of travel.\n    const degrees = heading(settings);\n    return Mesh.bandsAlong(mesh,settings.mode === 1 ? (degrees+270)%360 : degrees);\n  }\n\n  function pitchForCell(mesh,note,settings) {\n    if (settings.mode !== 1 && settings.mode !== 5) return note;\n    const bands = gestureBands(mesh,settings);\n    const index = bands.findIndex(band => band.includes(note));\n    return Math.floor((index+0.5)*128/bands.length);\n  }\n\n  function ripple(mesh,origin,limit) {\n    const seen = new Set([origin]), frames = [[origin]];\n    while (frames.length <= limit) {\n      const next = [];\n      for (const n of frames[frames.length-1]) {\n        for (const id of mesh.byNote.get(n).neighbors) {\n          if (!seen.has(id)) {\n            seen.add(id);\n            next.push(id);\n          }\n        }\n      }\n      if (!next.length) break;\n      frames.push(next);\n    }\n    return frames;\n  }\n\n  function walk(mesh,origin,steps,seed,degrees) {\n    const frames = [[origin]];\n    const radians = degrees*Math.PI/180;\n    const dx = Math.cos(radians), dy = Math.sin(radians);\n    let state = (seed << 8) | origin;\n    for (let i=0; i<steps; i++) {\n      const at = mesh.byNote.get(frames[i][0]);\n      let choices = at.neighbors;\n      if (!choices.length) break;\n      // Reverse only at a dead end. Each frame still traverses just one edge.\n      if (i && choices.length > 1) choices = choices.filter(n => n !== frames[i-1][0]);\n      state = (Math.imul(1664525,state) + 1013904223) >>> 0;\n      const random = seed ? state/4294967296 : Math.random();\n      if (degrees === null || choices.length === 1) {\n        frames.push([choices[Math.floor(random*choices.length)]]);\n        continue;\n      }\n      // Start on the closest available bearing. Then bias the random\n      // walk towards it, keeping side paths and turns at the edge possible.\n      const alignment = choices.map(n => {\n        const c = mesh.byNote.get(n), x = c.x-at.x, y = c.y-at.y;\n        return (x*dx+y*dy)/(Math.hypot(x,y) || 1);\n      });\n      const best = Math.max(...alignment);\n      const weights = alignment.map(a => i ? Math.exp(2*(a-best)) : Number(best-a < 1e-8));\n      let pick = random*weights.reduce((sum,w)=>sum+w,0);\n      let index = 0;\n      while (index < weights.length-1 && pick >= weights[index]) pick -= weights[index++];\n      frames.push([choices[index]]);\n    }\n    return frames;\n  }\n\n  function ray(mesh,origin,degrees,fixed) {\n    const frames = [[origin]], start = mesh.byNote.get(origin);\n    const radians = degrees*Math.PI/180;\n    const dx = Math.cos(radians), dy = Math.sin(radians);\n    let at = start;\n    // At an irregular edge a nearly sideways neighbour can still be a\n    // fraction farther forward. Only enter polygons the fixed line touches.\n    // Keep velocity-driven paths unchanged for existing scores.\n    function crossesLine(c) {\n      let left = false, right = false;\n      for (const [x,y] of c.points) {\n        const side = (x-start.x)*dy - (y-start.y)*dx;\n        if (side <= 1e-8) left = true;\n        if (side >= -1e-8) right = true;\n        if (left && right) return true;\n      }\n      return false;\n    }\n    // Use the original ray as a reference. A diagonal becomes a staircase\n    // on a four-neighbour grid. Positive projection prevents loops.\n    while (frames.length < mesh.cells.length) {\n      let best, score = Infinity;\n      for (const n of at.neighbors) {\n        const c = mesh.byNote.get(n);\n        const forward = (c.x-at.x)*dx + (c.y-at.y)*dy;\n        const length = Math.hypot(c.x-at.x,c.y-at.y);\n        if (forward <= length*1e-8 || (fixed && !crossesLine(c))) continue;\n        const error = Math.abs((c.x-start.x)*dy - (c.y-start.y)*dx);\n        const cost = error + 0.25*(length-forward);\n        if (cost < score) { best = c; score = cost; }\n      }\n      if (!best) break;\n      frames.push([best.note]);\n      at = best;\n    }\n    return frames;\n  }\n\n  function plan(mesh,pitch,velocity,settings) {\n    const {mode,seed} = settings;\n    if (mode === 1 || mode === 5) {\n      const bands = gestureBands(mesh,settings);\n      const index = Mesh.bandAt(mesh,pitch,bands);\n      return mode === 1 ? [bands[index]] : bands.slice(index).filter(b => b.length);\n    }\n    if (!mesh.byNote.has(pitch)) return [];\n    const degrees = heading(settings,velocity);\n    switch (mode) {\n      case 0: return [[pitch]];\n      case 2: return ripple(mesh,pitch,reach(velocity));\n      case 3: return walk(mesh,pitch,reach(velocity),seed,degrees);\n      case 4: return ray(mesh,pitch,degrees,settings.direction != null);\n      default: return [];\n    }\n  }\n\n  class Player {\n    constructor(mesh,emit) {\n      this.mesh = mesh;\n      this.emit = emit;\n      this.settings = {...defaults};\n      this.levels = new Array(128).fill(0);\n      this.voices = [];\n      this.bpm = 120;\n    }\n    control(cc,value) {\n      if (!Number.isInteger(value) || value < 0 || value > 127) return;\n      if (cc === 120 || cc === 123) return this.clear();\n      const key = controls[cc-20];\n      if (key && (cc !== 20 || value < modes.length)) {\n        this.settings[key] = key === 'direction' ? ccAngle(value) : value;\n      }\n    }\n    note(pitch,velocity,source = 'midi') {\n      if (![pitch,velocity].every(n => Number.isInteger(n) && n >= 0 && n <= 127)) return;\n      this.voices = this.voices.filter(v => !(v.held && v.pitch === pitch && v.source === source));\n      if (velocity) {\n        const s = this.settings, frames = plan(this.mesh,pitch,velocity,s);\n        if (frames.length) {\n          const accent = [0,1,5].includes(s.mode) ? velocity/127 : 1;\n          const level = Math.round(s.level*accent);\n          if (level) {\n            if (this.voices.length >= 128) this.voices.shift();\n            this.voices.push({pitch,source,frames,level,held:s.mode < 2,\n              age:0, stepsPerBeat:division(s.rate)/4, trail:s.mode < 2 ? 0 : s.trail >> 5});\n          }\n        }\n      }\n      this.render();\n    }\n    advance(ms) {\n      if (ms <= 0 || !this.voices.length) return;\n      let changed = false;\n      for (const v of this.voices) {\n        if (v.held) continue;\n        const before = Math.floor(v.age);\n        v.age += ms*this.bpm*v.stepsPerBeat/60000;\n        if (Math.floor(v.age) !== before) changed = true;\n      }\n      if (!changed) return;\n      this.voices = this.voices.filter(v => v.age < v.frames.length + v.trail);\n      this.render();\n    }\n    clear() {\n      this.voices = [];\n      this.render();\n    }\n    render() {\n      const next = new Array(128).fill(0);\n      for (const v of this.voices) {\n        const step = Math.floor(v.age);\n        for (let j=0; j<=v.trail && j<=step; j++) {\n          const frame = v.frames[step-j];\n          if (!frame) continue;\n          const value = Math.max(1,Math.round(v.level*Math.pow(0.5,j)));\n          for (const n of frame) next[n] = Math.max(next[n],value);\n        }\n      }\n      // A receiver can count note-ons. Balance every change in brightness.\n      const prev = this.levels;\n      this.levels = next;\n      for (let n=0; n<128; n++) if (prev[n] && next[n] !== prev[n]) this.emit(n,0);\n      for (let n=0; n<128; n++) if (next[n] && next[n] !== prev[n]) this.emit(n,next[n]);\n    }\n  }\n\n  return {Player,plan,modes,controls,defaults,division,reach,angle,directional,heading,pitchForCell,dialAngle,directionLabel};\n})(Mesh);\n\n\n// Embedded v8ui. The patch routes parsed notes, CCs and Live clock changes here.\ninlets = 1;\noutlets = 3;\nmgraphics.init();\nmgraphics.relative_coords = 0;\nmgraphics.autofill = 0;\n\nconst factory = /*DEFAULT_LAYOUT*/ {grid:[8,8,36]};\nconst player = new Gestures.Player(Mesh.compile(factory), (n,v) => {\n  outlet(0, [v ? 144 : 128,n,v]);\n  mgraphics.redraw();\n});\nlet clockTime = Date.now(), previousPlay = 0, velocity = 96;\nlet hover = null, pressed = null, dragField = null, report = '', lastInput = '', lastVelocity = null;\nlet aiming = null, overDial = false;\nlet stored = '', edited = {...player.settings};\n\nfunction bang() {\n  const now = Date.now();\n  player.advance(now-clockTime);\n  clockTime = now;\n}\nfunction tempo(value) {\n  bang();\n  if (value > 0) player.bpm = value;\n  mgraphics.redraw();\n}\nfunction playing(value) {\n  if (previousPlay && !value) blackout();\n  previousPlay = value;\n}\nfunction blackout() {\n  player.clear();\n  pressed = null;\n  lastInput = '';\n  lastVelocity = null;\n  mgraphics.redraw();\n}\nfunction note(pitch,vel) {\n  triggerNote(pitch,vel,'midi');\n}\nfunction triggerNote(pitch,vel,source) {\n  bang();\n  if (vel) {\n    const s = player.settings;\n    const valid = [1,5].includes(s.mode) || player.mesh.byNote.has(pitch);\n    lastVelocity = valid ? vel : null;\n    lastInput = valid ? 'Note ' + pitch + '   /   v ' + vel : 'Unmapped ' + pitch;\n    report = '';\n  }\n  player.note(pitch,vel,source);\n  mgraphics.redraw();\n}\nfunction control(cc,value) {\n  if (cc === 120 || cc === 123) return blackout();\n  player.control(cc,value);\n  mgraphics.redraw();\n}\n\n// Store short, symbol-safe chunks in one Live Blob parameter. CC playback\n// does not write to the undo history or replace the panel's saved defaults.\nfunction packState(mesh) {\n  const json = JSON.stringify({layout:Mesh.serialize(mesh), settings:edited, velocity});\n  const chunks = encodeURIComponent(json).match(/.{1,220}/g);\n  if (chunks.length > 2000) throw new Error('Mesh too large to store');\n  return [1,...chunks.map(s => 'm'+s)];\n}\nfunction publish(chunks) {\n  stored = chunks.join(' ');\n  outlet(1,chunks);\n}\nfunction recall(version,...chunks) {\n  const key = [version,...chunks].join(' ');\n  if (key === stored) return;\n  try {\n    let state;\n    if (version === 0) state = {layout:factory,settings:Gestures.defaults,velocity:96};\n    else if (version === 1) state = JSON.parse(decodeURIComponent(chunks.map(s => s.slice(1)).join('')));\n    else throw new Error('Unknown mesh state');\n    const mesh = Mesh.compile(state.layout);\n    blackout();\n    stored = key;\n    player.mesh = mesh;\n    hover = null;\n    player.settings = {...Gestures.defaults,...state.settings};\n    edited = {...player.settings};\n    velocity = state.velocity;\n    report = '';\n    mgraphics.redraw();\n  } catch (e) { showError(e); }\n}\nfunction showError(e) {\n  report = String(e.message).slice(0,52);\n  error('tesser_mesh: '+e.message+'\\n');\n  mgraphics.redraw();\n}\nfunction install(data) {\n  const mesh = Mesh.compile(data);\n  const chunks = packState(mesh);\n  blackout();\n  hover = null;\n  player.mesh = mesh;\n  report = '';\n  publish(chunks);\n  mgraphics.redraw();\n}\nfunction loadmesh(path) {\n  try {\n    const file = new File(path,'read');\n    if (!file.isopen) throw new Error('Cannot open mesh');\n    let text;\n    try {\n      if (file.eof > 1048576) throw new Error('File exceeds 1 MiB');\n      text = file.readstring(file.eof);\n    } finally { file.close(); }\n    install(JSON.parse(text.replace(/^\\uFEFF/,'')));\n  } catch (e) { showError(e); }\n}\n\nconst g = mgraphics;\nconst ink = [0.055,0.082,0.106], panel = [0.135,0.18,0.218], textColor = [0.92,0.95,0.96];\nconst mint = [0.46,0.89,0.76], quiet = [0.61,0.69,0.74], warm = [1,0.79,0.39];\nconst fields = ['rate','trail','level','seed','velocity'];\nconst fieldNames = ['Step  21','Trail  22','Level  23','Seed  24','Test vel'];\nconst hints = ['Hold a note to light its cell','Hold a band parallel to the arrow',\n  'Velocity sets the number of rings','Velocity sets the number of steps',\n  'Velocity sets the angle clockwise','Pitch selects the starting band'];\nconst dial = {x:556,y:116,r:16};\nconst editorButton = {x:497,y:5,w:95,h:21};\nlet overEditor = false;\nfunction onEditor(x,y) {\n  const b = editorButton;\n  return x>=b.x && x<b.x+b.w && y>=b.y && y<b.y+b.h;\n}\nfunction drawEditorButton() {\n  const {x,y,w,h} = editorButton;\n  const color = overEditor ? ink : mint;\n  rect(x,y,w,h,overEditor ? mint : panel);\n  label('Layout editor',x+39,y+14,11,color,true);\n  g.set_line_width(1.3);\n  g.move_to(x+77,y+14);\n  g.line_to(x+84,y+7);\n  g.move_to(x+77,y+7);\n  g.line_to(x+84,y+7);\n  g.line_to(x+84,y+14);\n  g.stroke();\n}\nfunction rect(x,y,w,h,color) {\n  g.set_source_rgba(...color,1);\n  g.rectangle(x,y,w,h);\n  g.fill();\n}\nfunction label(str,x,y,size,color,center) {\n  g.select_font_face('Arial');\n  g.set_font_size(size);\n  g.set_source_rgba(...color,1);\n  g.move_to(x-(center ? g.text_measure(String(str))[0]*0.5 : 0),y);\n  g.show_text(String(str));\n}\nfunction transform() {\n  const m = player.mesh, scale = Math.min(196/m.width,151/m.height);\n  return {scale, x:106-(m.minX+m.width/2)*scale, y:84-(m.minY+m.height/2)*scale};\n}\nfunction compass(s) {\n  const {x,y,r} = dial;\n  const active = Gestures.directional(s.mode);\n  const degrees = s.direction ?? Gestures.heading(s,lastVelocity ?? velocity);\n  const color = active ? mint : quiet;\n  rect(520,80,72,76,panel);\n  label('Direction 25',x,92,10,active ? textColor : quiet,true);\n  g.set_source_rgba(...quiet,1);\n  g.set_line_width(1);\n  g.arc(x,y,r,0,2*Math.PI);\n  g.stroke();\n  for (const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]) {\n    rect(x+a*r-1,y+b*r-1,2,2,quiet);\n  }\n  if (degrees != null) {\n    const rad = degrees*Math.PI/180, dx = Math.cos(rad), dy = Math.sin(rad);\n    g.set_source_rgba(...color,1);\n    g.set_line_width(2);\n    g.move_to(x-8*dx,y-8*dy);\n    g.line_to(x+11*dx,y+11*dy);\n    g.stroke();\n    g.move_to(x+5*dx+5*dy,y+5*dy-5*dx);\n    g.line_to(x+11*dx,y+11*dy);\n    g.line_to(x+5*dx-5*dy,y+5*dy+5*dx);\n    g.stroke();\n  }\n  label(degrees == null ? '—' : Math.round(degrees)+'°',x,149,12,color,true);\n}\nfunction paint() {\n  rect(0,0,600,169,ink);\n  const mesh = player.mesh, s = player.settings, view = transform();\n  const hovered = mesh.byNote.get(hover);\n  for (const c of mesh.cells) {\n    const v = player.levels[c.note]/127;\n    const color = v ? [0.3+0.7*v,0.26+0.6*v,0.18+0.35*v] :\n      hover === c.note ? mint : hovered && hovered.neighbors.includes(c.note) ? [0.2,0.44,0.42] : panel;\n    const [p,...others] = c.points;\n    g.move_to(view.x+p[0]*view.scale,view.y+p[1]*view.scale);\n    for (const [x,y] of others) g.line_to(view.x+x*view.scale,view.y+y*view.scale);\n    g.close_path();\n    g.set_source_rgba(...color,1);\n    g.fill_preserve();\n    g.set_source_rgba(...ink,1);\n    g.set_line_width(1.25);\n    g.stroke();\n  }\n  label('TESSER  /  MESH',216,20,12,mint);\n  g.set_font_size(11);\n  let name = mesh.name;\n  while (name && g.text_measure(name+'…')[0]>80) name = name.slice(0,-1);\n  label(name+(name===mesh.name ? '' : '…')+'  ·  '+mesh.cells.length,327,20,11,textColor);\n  label(Math.round(player.bpm)+' bpm',466,20,10,quiet,true);\n  drawEditorButton();\n  Gestures.modes.forEach((mode,i) => {\n    const x = 216+63*i;\n    rect(x,31,60,23,i === s.mode ? mint : panel);\n    label(mode,x+30,46,11,i === s.mode ? ink : textColor,true);\n  });\n  const hint = s.mode === 4 && s.direction != null ? 'Ray follows Direction' : hints[s.mode];\n  const info = overDial || aiming ? Gestures.directionLabel(s.direction)+'   ·   Shift-drag for 1°' :\n    hovered ? 'Cell '+hover+'   /   '+hovered.neighbors.length+' neighbours' : hint;\n  label(report || 'CC 20 = '+s.mode+'   ·   '+info,216,70,10.5,report ? warm : quiet);\n  if (!report) label(lastInput,532,70,10.5,warm,true);\n  const values = ['1/'+Gestures.division(s.rate),s.trail>>5,s.level,s.seed || 'Free',velocity];\n  fields.forEach((key,i) => {\n    const x = 216+i*60;\n    rect(x,80,56,37,panel);\n    label(fieldNames[i],x+28,93,10,quiet,true);\n    label(values[i],x+28,109,13,textColor,true);\n    rect(x,115,56*(i===4 ? velocity : s[key])/127,2,mint);\n  });\n  rect(216,130,89,26,panel);\n  rect(310,130,68,26,panel);\n  rect(383,130,72,26,panel);\n  rect(460,130,56,26,s.direction == null ? mint : panel);\n  label('Import JSON',260,147,11,textColor,true);\n  label('Grid 8×8',344,147,11,textColor,true);\n  label('Blackout',419,147,11,warm,true);\n  label('Auto dir',488,147,11,s.direction == null ? ink : textColor,true);\n  compass(s);\n}\nfunction cellAt(x,y) {\n  const t = transform();\n  const c = player.mesh.cells.find(c => Mesh.contains(c,(x-t.x)/t.scale,(y-t.y)/t.scale));\n  return c ? c.note : null;\n}\nfunction onidle(x,y) {\n  const value = x<210 ? cellAt(x,y) : null;\n  const over = x>=520 && x<592 && y>=80 && y<=156;\n  const editor = onEditor(x,y);\n  if (hover !== value || overDial !== over || overEditor !== editor) {\n    hover = value;\n    overDial = over;\n    overEditor = editor;\n    mgraphics.redraw();\n  }\n}\nfunction onidleout() {\n  hover = null;\n  overDial = false;\n  overEditor = false;\n  mgraphics.redraw();\n}\nfunction onclick(x,y,button,cmd,shift) {\n  if (onEditor(x,y)) {\n    max.message('launchbrowser','https://adrianartacho.github.io/tesser_mesh/');\n    return;\n  } else if (x<210) {\n    const c = player.mesh.byNote.get(cellAt(x,y));\n    if (!c) return;\n    pressed = Gestures.pitchForCell(player.mesh,c.note,player.settings);\n    triggerNote(pressed,velocity,'mouse');\n  } else if (x>=216 && x<593 && y>=31 && y<54) {\n    edited.mode = player.settings.mode = Math.floor((x-216)/63);\n    publish(packState(player.mesh));\n  } else if (x>=520 && x<592 && y>=80 && y<=156) {\n    aiming = {y,shift,start:Math.round(player.settings.direction ??\n      Gestures.heading(player.settings,lastVelocity ?? velocity) ?? 0)};\n    aim(x,y);\n  } else if (x>=216 && x<516 && y>=80 && y<118) {\n    dragField = Math.floor((x-216)/60);\n    adjust(x);\n  } else if (y>=130 && y<=156) {\n    if (x>=216 && x<=305) outlet(2,'bang');\n    if (x>=310 && x<=378) install(Mesh.grid());\n    if (x>=383 && x<=455) blackout();\n    if (x>=460 && x<516) {\n      edited.direction = player.settings.direction = null;\n      publish(packState(player.mesh));\n    }\n  }\n  mgraphics.redraw();\n}\nfunction aim(x,y) {\n  const degrees = aiming.shift ? (Math.round(aiming.start+aiming.y-y)%360+360)%360 :\n    Gestures.dialAngle(x-dial.x,y-dial.y);\n  if (degrees == null) return;\n  edited.direction = player.settings.direction = degrees;\n  mgraphics.redraw();\n}\nfunction adjust(x) {\n  const value = Math.max(0,Math.min(127,Math.round((x-216-dragField*60)*127/55)));\n  if (dragField === 4) { velocity = Math.max(1,value); lastVelocity = null; }\n  else edited[fields[dragField]] = player.settings[fields[dragField]] = value;\n  mgraphics.redraw();\n}\nfunction ondrag(x,y,button) {\n  if (aiming) {\n    if (button) aim(x,y);\n    else { aiming = null; publish(packState(player.mesh)); }\n  }\n  if (dragField !== null) {\n    if (button) adjust(x);\n    else { dragField = null; publish(packState(player.mesh)); }\n  }\n  if (!button && pressed !== null) {\n    triggerNote(pressed,0,'mouse');\n    pressed = null;\n  }\n}\n",
                        "filename": "none",
                        "flags": 0,
                        "embed": 1,
                        "autowatch": 0
                    }
                }
            },
            {
                "box": {
                    "id": "events",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 1,
                    "outlettype": [ "" ],
                    "patching_rect": [ 24.0, 474.0, 45.0, 22.0 ],
                    "text": "iter"
                }
            },
            {
                "box": {
                    "id": "output",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 0,
                    "patching_rect": [ 24.0, 510.0, 58.0, 22.0 ],
                    "text": "midiout"
                }
            },
            {
                "box": {
                    "id": "state",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 3,
                    "outlettype": [ "", "", "" ],
                    "patching_rect": [ 325.0, 474.0, 115.0, 22.0 ],
                    "restore": [ 0 ],
                    "saved_attribute_attributes": {
                        "valueof": {
                            "parameter_invisible": 1,
                            "parameter_longname": "MeshState",
                            "parameter_modmode": 0,
                            "parameter_shortname": "MeshState",
                            "parameter_type": 3
                        }
                    },
                    "saved_object_attributes": {
                        "parameter_enable": 1,
                        "parameter_mappable": 0
                    },
                    "text": "pattr MeshState",
                    "varname": "MeshState"
                }
            },
            {
                "box": {
                    "id": "restore",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 1,
                    "outlettype": [ "" ],
                    "patching_rect": [ 325.0, 510.0, 103.0, 22.0 ],
                    "text": "prepend recall"
                }
            },
            {
                "box": {
                    "id": "open",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 2,
                    "outlettype": [ "", "bang" ],
                    "patching_rect": [ 548.0, 474.0, 85.0, 22.0 ],
                    "text": "opendialog"
                }
            },
            {
                "box": {
                    "id": "file",
                    "maxclass": "newobj",
                    "numinlets": 1,
                    "numoutlets": 1,
                    "outlettype": [ "" ],
                    "patching_rect": [ 548.0, 510.0, 135.0, 22.0 ],
                    "text": "prepend loadmesh"
                }
            }
        ],
        "lines": [
            {
                "patchline": {
                    "destination": [ "screen", 0 ],
                    "source": [ "cc", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "output", 0 ],
                    "source": [ "events", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "screen", 0 ],
                    "source": [ "file", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "property0", 0 ],
                    "source": [ "id0", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "watch0", 1 ],
                    "source": [ "id0", 1 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "property1", 0 ],
                    "source": [ "id1", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "watch1", 1 ],
                    "source": [ "id1", 1 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "timer", 0 ],
                    "source": [ "init", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "parse", 0 ],
                    "source": [ "input", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "song", 0 ],
                    "order": 0,
                    "source": [ "live", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "state", 0 ],
                    "order": 1,
                    "source": [ "live", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "screen", 0 ],
                    "source": [ "notes", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "file", 0 ],
                    "source": [ "open", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "cc", 0 ],
                    "source": [ "parse", 2 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "notes", 0 ],
                    "source": [ "parse", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "id0", 0 ],
                    "order": 1,
                    "source": [ "path", 1 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "id1", 0 ],
                    "order": 0,
                    "source": [ "path", 1 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "watch0", 0 ],
                    "source": [ "property0", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "watch1", 0 ],
                    "source": [ "property1", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "screen", 0 ],
                    "source": [ "restore", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "events", 0 ],
                    "source": [ "screen", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "open", 0 ],
                    "source": [ "screen", 2 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "state", 0 ],
                    "source": [ "screen", 1 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "path", 0 ],
                    "source": [ "song", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "restore", 0 ],
                    "source": [ "state", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "screen", 0 ],
                    "source": [ "timer", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "screen", 0 ],
                    "source": [ "update0", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "screen", 0 ],
                    "source": [ "update1", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "update0", 0 ],
                    "source": [ "watch0", 0 ]
                }
            },
            {
                "patchline": {
                    "destination": [ "update1", 0 ],
                    "source": [ "watch1", 0 ]
                }
            }
        ],
        "parameters": {
            "state": [ "MeshState", "MeshState", 0 ],
            "parameterbanks": {
                "0": {
                    "index": 0,
                    "name": "",
                    "parameters": [ "-", "-", "-", "-", "-", "-", "-", "-" ],
                    "buttons": [ "-", "-", "-", "-", "-", "-", "-", "-" ]
                }
            },
            "inherited_shortname": 1
        },
        "latency": 0,
        "is_mpe": 0,
        "external_mpe_tuning_enabled": 0,
        "minimum_live_version": "",
        "minimum_max_version": "",
        "platform_compatibility": 0,
        "project": {
            "name": "tesser_mesh.amxd",
            "version": 1,
            "creationdate": 3880668296,
            "modificationdate": 3880668296,
            "viewrect": [ 0.0, 0.0, 300.0, 500.0 ],
            "autoorganize": 1,
            "hideprojectwindow": 1,
            "showdependencies": 1,
            "autolocalize": 0,
            "contents": {
                "patchers": {                }
            },
            "layout": {            },
            "searchpath": {            },
            "detailsvisible": 0,
            "amxdtype": 1835887981,
            "readonly": 0,
            "devpathtype": 0,
            "devpath": ".",
            "sortmode": 0,
            "viewmode": 0,
            "includepackages": 0
        },
        "autosave": 0,
        "bgcolor": [ 0.279471418544607, 0.279471350143365, 0.279471368104493, 1.0 ],
        "editing_bgcolor": [ 0.279471418544607, 0.279471350143365, 0.279471368104493, 1.0 ]
    }
}