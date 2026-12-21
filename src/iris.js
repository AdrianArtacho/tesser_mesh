// A radial tiling. All four rings share the same 72 angular samples.
function iris() {
  const cells = [];
  function arc(radius,from,to) {
    const points = [];
    for (let i=from; i<=to; i++) {
      const angle = (i%72)*Math.PI/36 - Math.PI/2;
      points.push([radius*Math.cos(angle),radius*Math.sin(angle)].map(x => Math.round(x*100)/100));
    }
    return points;
  }
  cells.push({note:36,points:arc(60,0,71)});
  [6,12,18,24].forEach((count,i) => {
    const step = 72/count, radius = (i+1)*60;
    for (let j=0; j<count; j++) {
      const a = i+j*step, b = a+step;
      cells.push({note:36+cells.length,points:arc(radius,a,b).concat(arc(radius+60,a,b).reverse())});
    }
  });
  return {name:'Iris',columns:9,tolerance:0,cells};
}
if (typeof module !== 'undefined') module.exports = iris;
