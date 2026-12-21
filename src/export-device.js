// The standalone editor includes the stock patcher, with no external scripts.
// Only the factory defaults change. The layout is never evaluated.
function exportDevice(template,layout,direction = null) {
  const patch = JSON.parse(JSON.stringify(template));
  const file = patch.patcher.boxes.find(entry => entry.box.id === 'screen').box.textfile;
  const marker = '/*DEFAULT_LAYOUT*/ {grid:[8,8,36]}';
  if (!file.text.includes(marker)) throw new Error('Missing device template');
  if (direction !== null) {
    if (!Number.isInteger(direction) || direction < 0 || direction >= 360) throw new Error('Invalid direction');
    file.text = file.text.replace('/*DEFAULT_DIRECTION*/ null',String(direction));
  }
  if (layout) file.text = file.text.replace(marker,() => JSON.stringify(layout));
  const body = new TextEncoder().encode(JSON.stringify(patch,null,2)+'\n\0');
  const bytes = new Uint8Array(32+body.length);
  const fields = new DataView(bytes.buffer);
  bytes.set(new TextEncoder().encode('ampf....mmmmmeta........ptch....'));
  fields.setUint32(4,4,true);
  fields.setUint32(16,4,true);
  fields.setUint32(20,0,true);
  fields.setUint32(28,body.length,true);
  bytes.set(body,32);
  return bytes;
}
if (typeof module !== 'undefined') module.exports = exportDevice;
