// Eight bars, one MIDI track. Give the controller envelopes a sixteenth
// before the first note of each bar and repeat values to hold plateaus.
const fs = require('node:fs');
const path = require('node:path');
const steps = [
  [0, [[1,37,96,3],[5,46,74,3],[9,55,96,5],[9,64,80,5]]],
  [1, [[1,0,85,3],[5,42,105,3],[9,85,95,3],[13,127,117,2]]],
  [2, [[1,37,1],[5,37,19],[9,37,96]]],
  [3, [[1,63,96]]],
  [4, [[1,63,1],[5,63,33],[9,63,65],[13,63,97]]],
  [5, [[1,0,110],[9,62,90]]],
  [2, [[1,54,38],[5,72,48],[9,46,60]]],
  [3, [[1,37,79],[3,80,79]]]
];

function score(compass = false) {
  const events = [];
  function add(tick,...bytes) { events.push({tick,bytes}); }
  function controls(start,duration,values) {
    values.forEach((value,i) => {
      add(start,176,20+i,value);
      add(start+duration-1,176,20+i,value);
    });
  }
  if (compass) {
    // Two bars per gesture, two beats per heading. Hold velocity constant
    // so the only change within each gesture is CC 25.
    const gestures = [[1,24],[3,65],[4,65],[5,0]];
    gestures.forEach(([mode,pitch],i) => {
      for (let turn=0; turn<4; turn++) {
        const start = (i*4+turn)*960;
        controls(start,960,[mode,96,32,112,7,turn*32]);
        add(start+120,144,pitch,96);
        add(start+840,128,pitch,0);
      }
    });
    add(gestures.length*3840,255,47,0);
  } else {
    steps.forEach(([mode,notes],bar) => {
      const start = bar*1920;
      controls(start,1920,[mode,64,32,112,7]);
      for (const [step,pitch,vel,duration=1] of notes) {
        add(start+step*120,144,pitch,vel);
        add(start+(step+duration)*120,128,pitch,0);
      }
    });
    add(steps.length*1920,255,47,0);
  }
  let previous = 0;
  const bytes = [];
  for (const {tick,bytes:message} of events.sort((a,b) => a.tick-b.tick)) {
    let n = tick-previous;
    const delta = [n & 127];
    while (n >>= 7) delta.unshift(128 | (n & 127));
    bytes.push(...delta,...message);
    previous = tick;
  }
  const header = Buffer.from('4d546864000000060000000101e04d54726b00000000','hex');
  header.writeUInt32BE(bytes.length,18);
  return Buffer.concat([header,Buffer.from(bytes)]);
}
if (require.main === module) {
  fs.writeFileSync(path.join(__dirname,'../examples/Mesh Study.mid'),score());
  fs.writeFileSync(path.join(__dirname,'../examples/Compass.mid'),score(true));
}
module.exports = score;
