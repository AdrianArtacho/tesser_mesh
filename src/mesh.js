// Plain JavaScript shared by the Max device, browser and tests.
const Mesh = (() => {
  function check(condition, message) {
    if (!condition) throw new Error(message);
  }

  function grid(cols = 8, rows = 8, first = 36) {
    check([cols, rows, first].every(Number.isInteger) && cols > 0 && rows > 0 &&
      first >= 0 && first + rows * cols <= 128, 'Grid must fit MIDI notes 0–127');
    const cells = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        cells.push({note: first + cells.length, points: [[x,y],[x+1,y],[x+1,y+1],[x,y+1]]});
      }
    }
    return {name: cols + ' × ' + rows, cells, columns: cols, tolerance: 0};
  }

  function polygon(note, points) {
    check(Array.isArray(points) && points.length >= 3 && points.every(p =>
      Array.isArray(p) && p.length === 2 && p.every(v => Number.isFinite(v) && Math.abs(v) <= 1e9)),
      'Invalid polygon at note ' + note);
    // Area-weighted centre is invariant to extra vertices along an edge.
    let area = 0, cx = 0, cy = 0;
    for (let i = 0; i < points.length; i++) {
      const [x,y] = points[i], [u,v] = points[(i+1) % points.length];
      const cross = x*v - y*u;
      area += cross;
      cx += (x+u)*cross;
      cy += (y+v)*cross;
    }
    check(area !== 0, 'Zero area at note ' + note);
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    return {note, points, x: cx/(3*area), y: cy/(3*area), neighbors: [],
      left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys),
      winding: Math.sign(area)};
  }

  function segments(cell) {
    const edges = [];
    cell.points.forEach((p, i, ps) => {
      const q = ps[(i+1) % ps.length];
      const [x,y] = cell.winding > 0 ? p : q, [u,v] = cell.winding > 0 ? q : p;
      const len = Math.hypot(u-x,v-y);
      if (len) edges.push({x,y,u,v,len, dx:(u-x)/len, dy:(v-y)/len});
    });
    return edges;
  }

  // With consistent winding a shared boundary runs in opposite directions.
  // Compare only the overlapping span so T junctions and split edges work.
  function matches(a,b,tol) {
    const dot = a.dx*b.dx + a.dy*b.dy;
    if (dot > -0.97) return false;
    const dx = b.x-a.x, dy = b.y-a.y;
    const start = dx*a.dx + dy*a.dy;
    const lo = Math.max(0, start + dot*b.len), hi = Math.min(a.len, start);
    if (hi-lo <= Math.max(1e-9, Math.min(tol, 0.4*Math.min(a.len,b.len)))) return false;
    const offset = dx*a.dy - dy*a.dx;
    const slope = (b.dx*a.dy - b.dy*a.dx)/dot;
    return Math.max(Math.abs(offset+(lo-start)*slope), Math.abs(offset+(hi-start)*slope)) <= tol+1e-9;
  }

  function infer(cells, tol) {
    const lines = cells.map(segments), pairs = [];
    cells.forEach((a,i) => {
      for (let j = 0; j < i; j++) {
        const b = cells[j];
        if (a.right+tol < b.left || a.left > b.right+tol ||
            a.bottom+tol < b.top || a.top > b.bottom+tol) continue;
        if (lines[i].some(e => lines[j].some(f => matches(e,f,tol)))) pairs.push([b.note,a.note]);
      }
    });
    return pairs;
  }

  function compile(data) {
    check(data && typeof data === 'object', 'Expected a JSON layout');
    if (data.grid) {
      check(Array.isArray(data.grid) && [2,3].includes(data.grid.length), 'Expected [columns, rows, first note]');
      data = grid(...data.grid);
    }
    const source = data.cells || data.keys;
    check(Array.isArray(source) && source.length > 0 && source.length <= 128, 'Expected 1–128 polygons');
    const byNote = new Map();
    let count = 0;
    const cells = source.map(c => {
      check(c && (!c.shape || c.shape === 'polygon'), 'Use polygon shapes only');
      const n = c.note === undefined ? c.midiNote : c.note;
      check(Number.isInteger(n) && n >= 0 && n <= 127 && !byNote.has(n), 'Invalid or duplicate note ' + n);
      count += Array.isArray(c.points) ? c.points.length : 0;
      check(count <= 4096, 'Maximum 4096 vertices');
      const cell = polygon(n,c.points);
      byNote.set(n,cell);
      return cell;
    }).sort((a,b) => a.note-b.note);
    const minX = Math.min(...cells.map(c => c.left)), minY = Math.min(...cells.map(c => c.top));
    const width = Math.max(...cells.map(c => c.right))-minX;
    const height = Math.max(...cells.map(c => c.bottom))-minY;
    const tolerance = data.tolerance === undefined ? 0.006*Math.min(width,height) : data.tolerance;
    check(Number.isFinite(tolerance) && tolerance >= 0, 'Invalid tolerance');
    const edges = data.edges === undefined ? infer(cells,tolerance) : data.edges;
    check(Array.isArray(edges) && edges.length <= 8128, 'Invalid edge list');
    for (const pair of edges) {
      check(Array.isArray(pair) && pair.length === 2 && pair.every(n => byNote.has(n)) &&
        pair[0] !== pair[1], 'Invalid edge endpoints');
      const [a,b] = pair.map(n => byNote.get(n));
      if (!a.neighbors.includes(b.note)) {
        a.neighbors.push(b.note);
        b.neighbors.push(a.note);
      }
    }
    const columns = data.columns === undefined ?
      Math.max(1,Math.min(cells.length,Math.round(Math.sqrt(cells.length*width/height)))) : data.columns;
    check(Number.isInteger(columns) && columns > 0 && columns <= 128, 'Invalid column count');
    const bands = Array.from({length:columns}, () => []);
    for (const c of cells) {
      c.neighbors.sort((a,b) => a-b);
      c.band = Math.max(0, Math.min(columns-1,Math.floor((c.x-minX)*columns/width)));
      bands[c.band].push(c.note);
    }
    const name = typeof data.name === 'string' ? data.name.slice(0,48) : 'Custom';
    return {name, cells, byNote, bands, minX, minY, width, height};
  }

  // Save the resolved graph. No filename, background image or external lookup is needed.
  function serialize(mesh) {
    const edges = [];
    for (const c of mesh.cells) {
      for (const n of c.neighbors) if (n > c.note) edges.push([c.note,n]);
    }
    return {name: mesh.name, columns: mesh.bands.length,
      cells: mesh.cells.map(({note,points}) => ({note,points})), edges};
  }

  // Project centres along the direction of travel. Use the same partition
  // for opposite headings so a 180° turn reverses even the boundary ties.
  function bandsAlong(mesh,degrees) {
    if (!degrees) return mesh.bands;
    if (degrees >= 180) return bandsAlong(mesh,degrees-180).slice().reverse();
    const rad = degrees*Math.PI/180;
    const dx = degrees === 90 ? 0 : Math.cos(rad), dy = Math.sin(rad);
    const columns = mesh.bands.length;
    const rows = Math.max(1,Math.round(columns*mesh.height/mesh.width));
    // At 45° an N × M grid has N + M − 1 distinct diagonals.
    const span = Math.abs(dx)*(columns-1) + dy*(rows-1);
    const count = Math.min(128,1+Math.round(span/Math.max(Math.abs(dx),dy)));
    const bands = Array.from({length:count},()=>[]);
    const width = Math.abs(dx)*mesh.width + dy*mesh.height;
    const startX = mesh.minX + (dx < 0 ? mesh.width : 0);
    for (const c of mesh.cells) {
      const position = ((c.x-startX)*dx + (c.y-mesh.minY)*dy)/width;
      const index = Math.max(0,Math.min(count-1,Math.floor(position*count)));
      bands[index].push(c.note);
    }
    return bands;
  }

  function bandAt(mesh,pitch,bands = mesh.bands) {
    const pos = Math.min(bands.length-1,Math.floor(pitch*bands.length/128));
    for (let d=0; d<bands.length; d++) {
      if (bands[pos-d]?.length) return pos-d;
      if (bands[pos+d]?.length) return pos+d;
    }
  }

  function contains(cell,x,y) {
    let inside = false;
    const points = cell.points;
    for (let i=0, j=points.length-1; i<points.length; j=i++) {
      const [u,v] = points[i], [s,t] = points[j];
      if ((v>y) !== (t>y) && x < u+(s-u)*(y-v)/(t-v)) inside = !inside;
    }
    return inside;
  }

  return {grid,compile,serialize,bandsAlong,bandAt,contains};
})();
if (typeof module !== 'undefined') module.exports = Mesh;
