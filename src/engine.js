const Gestures = ((Mesh) => {
  const modes = ['Point','Column','Ripple','Walk','Ray','Sweep'];
  const defaults = {mode:2, rate:64, trail:32, level:112, seed:7, direction:/*DEFAULT_DIRECTION*/ null};
  const controls = ['mode','rate','trail','level','seed','direction'];
  const reach = v => 1 + Math.floor((v-1)*16/127);
  const division = rate => 4 << (rate >> 5);
  const angle = v => (v-1)*360/128;
  const directional = mode => [1,3,4,5].includes(mode);
  const ccAngle = value => Math.round(value*360/128);
  function directionLabel(degrees) {
    if (degrees == null) return 'CC 25';
    const value = Math.round(degrees*128/360)%128;
    return 'CC 25 ' + (ccAngle(value) === degrees ? '= ' : '≈ ') + value;
  }

  function dialAngle(x,y) {
    if (Math.hypot(x,y) < 3) return null;
    const degrees = Math.atan2(y,x)*180/Math.PI;
    const nearest = Math.round(degrees/45)*45;
    return ((Math.abs(nearest-degrees)<5 ? nearest : Math.round(degrees))+360)%360;
  }

  // Null means Auto, including when restoring a Set made before CC 25.
  function heading({mode,direction},velocity) {
    if (!directional(mode)) return null;
    if (direction != null) return direction;
    if (mode === 1) return 90;
    if (mode === 4) return angle(velocity);
    return mode === 3 ? null : 0;
  }

  function gestureBands(mesh,settings) {
    // Column's arrow runs along the lit band. Pitch selects across it.
    // Sweep's arrow points along the direction of travel.
    const degrees = heading(settings);
    return Mesh.bandsAlong(mesh,settings.mode === 1 ? (degrees+270)%360 : degrees);
  }

  function pitchForCell(mesh,note,settings) {
    if (settings.mode !== 1 && settings.mode !== 5) return note;
    const bands = gestureBands(mesh,settings);
    const index = bands.findIndex(band => band.includes(note));
    return Math.floor((index+0.5)*128/bands.length);
  }

  function ripple(mesh,origin,limit) {
    const seen = new Set([origin]), frames = [[origin]];
    while (frames.length <= limit) {
      const next = [];
      for (const n of frames[frames.length-1]) {
        for (const id of mesh.byNote.get(n).neighbors) {
          if (!seen.has(id)) {
            seen.add(id);
            next.push(id);
          }
        }
      }
      if (!next.length) break;
      frames.push(next);
    }
    return frames;
  }

  function walk(mesh,origin,steps,seed,degrees) {
    const frames = [[origin]];
    const radians = degrees*Math.PI/180;
    const dx = Math.cos(radians), dy = Math.sin(radians);
    let state = (seed << 8) | origin;
    for (let i=0; i<steps; i++) {
      const at = mesh.byNote.get(frames[i][0]);
      let choices = at.neighbors;
      if (!choices.length) break;
      // Reverse only at a dead end. Each frame still traverses just one edge.
      if (i && choices.length > 1) choices = choices.filter(n => n !== frames[i-1][0]);
      state = (Math.imul(1664525,state) + 1013904223) >>> 0;
      const random = seed ? state/4294967296 : Math.random();
      if (degrees === null || choices.length === 1) {
        frames.push([choices[Math.floor(random*choices.length)]]);
        continue;
      }
      // Start on the closest available bearing. Then bias the random
      // walk towards it, keeping side paths and turns at the edge possible.
      const alignment = choices.map(n => {
        const c = mesh.byNote.get(n), x = c.x-at.x, y = c.y-at.y;
        return (x*dx+y*dy)/(Math.hypot(x,y) || 1);
      });
      const best = Math.max(...alignment);
      const weights = alignment.map(a => i ? Math.exp(2*(a-best)) : Number(best-a < 1e-8));
      let pick = random*weights.reduce((sum,w)=>sum+w,0);
      let index = 0;
      while (index < weights.length-1 && pick >= weights[index]) pick -= weights[index++];
      frames.push([choices[index]]);
    }
    return frames;
  }

  function ray(mesh,origin,degrees,fixed) {
    const frames = [[origin]], start = mesh.byNote.get(origin);
    const radians = degrees*Math.PI/180;
    const dx = Math.cos(radians), dy = Math.sin(radians);
    let at = start;
    // At an irregular edge a nearly sideways neighbour can still be a
    // fraction farther forward. Only enter polygons the fixed line touches.
    // Keep velocity-driven paths unchanged for existing scores.
    function crossesLine(c) {
      let left = false, right = false;
      for (const [x,y] of c.points) {
        const side = (x-start.x)*dy - (y-start.y)*dx;
        if (side <= 1e-8) left = true;
        if (side >= -1e-8) right = true;
        if (left && right) return true;
      }
      return false;
    }
    // Use the original ray as a reference. A diagonal becomes a staircase
    // on a four-neighbour grid. Positive projection prevents loops.
    while (frames.length < mesh.cells.length) {
      let best, score = Infinity;
      for (const n of at.neighbors) {
        const c = mesh.byNote.get(n);
        const forward = (c.x-at.x)*dx + (c.y-at.y)*dy;
        const length = Math.hypot(c.x-at.x,c.y-at.y);
        if (forward <= length*1e-8 || (fixed && !crossesLine(c))) continue;
        const error = Math.abs((c.x-start.x)*dy - (c.y-start.y)*dx);
        const cost = error + 0.25*(length-forward);
        if (cost < score) { best = c; score = cost; }
      }
      if (!best) break;
      frames.push([best.note]);
      at = best;
    }
    return frames;
  }

  function plan(mesh,pitch,velocity,settings) {
    const {mode,seed} = settings;
    if (mode === 1 || mode === 5) {
      const bands = gestureBands(mesh,settings);
      const index = Mesh.bandAt(mesh,pitch,bands);
      return mode === 1 ? [bands[index]] : bands.slice(index).filter(b => b.length);
    }
    if (!mesh.byNote.has(pitch)) return [];
    const degrees = heading(settings,velocity);
    switch (mode) {
      case 0: return [[pitch]];
      case 2: return ripple(mesh,pitch,reach(velocity));
      case 3: return walk(mesh,pitch,reach(velocity),seed,degrees);
      case 4: return ray(mesh,pitch,degrees,settings.direction != null);
      default: return [];
    }
  }

  class Player {
    constructor(mesh,emit) {
      this.mesh = mesh;
      this.emit = emit;
      this.settings = {...defaults};
      this.levels = new Array(128).fill(0);
      this.voices = [];
      this.bpm = 120;
    }
    control(cc,value) {
      if (!Number.isInteger(value) || value < 0 || value > 127) return;
      if (cc === 120 || cc === 123) return this.clear();
      const key = controls[cc-20];
      if (key && (cc !== 20 || value < modes.length)) {
        this.settings[key] = key === 'direction' ? ccAngle(value) : value;
      }
    }
    note(pitch,velocity,source = 'midi') {
      if (![pitch,velocity].every(n => Number.isInteger(n) && n >= 0 && n <= 127)) return;
      this.voices = this.voices.filter(v => !(v.held && v.pitch === pitch && v.source === source));
      if (velocity) {
        const s = this.settings, frames = plan(this.mesh,pitch,velocity,s);
        if (frames.length) {
          const accent = [0,1,5].includes(s.mode) ? velocity/127 : 1;
          const level = Math.round(s.level*accent);
          if (level) {
            if (this.voices.length >= 128) this.voices.shift();
            this.voices.push({pitch,source,frames,level,held:s.mode < 2,
              age:0, stepsPerBeat:division(s.rate)/4, trail:s.mode < 2 ? 0 : s.trail >> 5});
          }
        }
      }
      this.render();
    }
    advance(ms) {
      if (ms <= 0 || !this.voices.length) return;
      let changed = false;
      for (const v of this.voices) {
        if (v.held) continue;
        const before = Math.floor(v.age);
        v.age += ms*this.bpm*v.stepsPerBeat/60000;
        if (Math.floor(v.age) !== before) changed = true;
      }
      if (!changed) return;
      this.voices = this.voices.filter(v => v.age < v.frames.length + v.trail);
      this.render();
    }
    clear() {
      this.voices = [];
      this.render();
    }
    render() {
      const next = new Array(128).fill(0);
      for (const v of this.voices) {
        const step = Math.floor(v.age);
        for (let j=0; j<=v.trail && j<=step; j++) {
          const frame = v.frames[step-j];
          if (!frame) continue;
          const value = Math.max(1,Math.round(v.level*Math.pow(0.5,j)));
          for (const n of frame) next[n] = Math.max(next[n],value);
        }
      }
      // A receiver can count note-ons. Balance every change in brightness.
      const prev = this.levels;
      this.levels = next;
      for (let n=0; n<128; n++) if (prev[n] && next[n] !== prev[n]) this.emit(n,0);
      for (let n=0; n<128; n++) if (next[n] && next[n] !== prev[n]) this.emit(n,next[n]);
    }
  }

  return {Player,plan,modes,controls,defaults,division,reach,angle,directional,heading,pitchForCell,dialAngle,directionLabel};
})(typeof module !== 'undefined' ? require('./mesh') : Mesh);
if (typeof module !== 'undefined') module.exports = Gestures;
