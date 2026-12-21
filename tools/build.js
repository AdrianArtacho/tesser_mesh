const fs = require('node:fs');
const path = require('node:path');
const Mesh = require('../src/mesh');
const exportDevice = require('../src/export-device');

function readSource(file) {
  return fs.readFileSync(path.join(__dirname,'../src',file+'.js'),'utf8')
    .replace(/^if \(typeof module .*$/gm,'')
    .replace("typeof module !== 'undefined' ? require('./mesh') : Mesh", 'Mesh');
}
function device() {
  const code = ['mesh','engine','device'].map(readSource).join('\n');
  const boxes = [], lines = [];
  function box(id,maxclass,rect,nin,types,attributes) {
    boxes.push({box:{id,maxclass,patching_rect:rect,numinlets:nin,numoutlets:types.length,outlettype:types,...attributes}});
  }
  function object(id,text,x,y,w,nin=1,types=[''],attrs={}) {
    box(id,'newobj',[x,y,w,22],nin,types,{text,...attrs});
  }
  function wire(from,to,port=0,inlet=0) {
    lines.push({patchline:{source:[from,port],destination:[to,inlet]}});
  }
  function message(id,text,x,y,w) {
    box(id,'message',[x,y,w,22],2,[''],{text});
  }

  object('input','midiin',24,20,50,1,['int']);
  object('parse','midiparse',24,55,105,1,['','','','int','int','','int','']);
  object('notes','prepend note',24,94,92);
  object('cc','prepend control',122,94,107);
  wire('input','parse');
  wire('parse','notes');
  wire('parse','cc',2);
  object('init','loadmess 1',250,55,80);
  object('timer','qmetro 12',250,94,78,2,['bang']);
  wire('init','timer');

  object('live','live.thisdevice',363,20,98,1,['bang','int','int']);
  message('song','path live_set',363,54,94);
  object('path','live.path',363,88,84,1,['','','']);
  wire('live','song');
  wire('song','path');
  // Select the property after assigning the id to each observer.
  for (const [i,property] of ['tempo','is_playing'].entries()) {
    const x = 363+155*i;
    object('id'+i,'t b l',x,122,50,1,['bang','list']);
    message('property'+i,'property '+property,x,155,130);
    object('watch'+i,'live.observer',x,188,128,2,['',''],{saved_object_attributes:{_persistence:0}});
    object('update'+i,'prepend '+(i?'playing':'tempo'),x,220,117);
    wire('path','id'+i,1);
    wire('id'+i,'watch'+i,1,1);
    wire('id'+i,'property'+i);
    wire('property'+i,'watch'+i);
    wire('watch'+i,'update'+i);
  }

  box('screen','v8ui',[24,274,600,169],1,['','','bang'],{
    presentation:1,presentation_rect:[0,0,600,169],border:0,parameter_enable:0,
    filename:'none',textfile:{text:code,filename:'none',flags:0,embed:1,autowatch:0}
  });
  for (const id of ['notes','cc','timer','update0','update1']) wire(id,'screen');
  object('events','iter',24,474,45,1,['']);
  object('output','midiout',24,510,58,1,[]);
  wire('screen','events');
  wire('events','output');
  object('state','pattr MeshState',325,474,115,1,['','',''],{
    varname:'MeshState',restore:[0],saved_object_attributes:{parameter_enable:1,parameter_mappable:0},
    saved_attribute_attributes:{valueof:{parameter_invisible:1,parameter_longname:'MeshState',
      parameter_modmode:0,parameter_shortname:'MeshState',parameter_type:3}}
  });
  object('restore','prepend recall',325,510,103);
  wire('screen','state',1);
  wire('live','state');
  wire('state','restore');
  wire('restore','screen');
  object('open','opendialog',548,474,85,1,['','bang']);
  object('file','prepend loadmesh',548,510,135);
  wire('screen','open',2);
  wire('open','file');
  wire('file','screen');
  return {patcher:{fileversion:1,appversion:{major:9,minor:1,revision:5,architecture:'x64',modernui:1},
    classnamespace:'box',rect:[80,80,725,575],openrect:[0,0,600,169],devicewidth:600,
    openinpresentation:1,default_fontsize:12,title:'tesser_mesh',description:'Play spatial gestures on a MIDI-addressed mesh.',
    boxes,lines,parameters:{state:['MeshState','MeshState',0],inherited_shortname:1},
    dependency_cache:[],latency:0,autosave:0,
    project:{version:1,amxdtype:1835887981,autoorganize:1,hideprojectwindow:1,contents:{patchers:{}},
      layout:{},searchpath:{},devpathtype:0,devpath:'.',readonly:0}}};
}

function amxd(patch,layout) {
  return Buffer.from(exportDevice(patch,layout));
}
// Keep the embedded script in the editable Max project in sync, preserving
// Max's own formatting, patch cords and project settings.
function syncProject(patch) {
  const file = path.join(__dirname,'../tesser_mesh/patchers/tesser_mesh.maxpat');
  const original = fs.readFileSync(file,'utf8');
  const script = p => p.patcher.boxes.find(({box})=>box.id==='screen').box.textfile.text;
  const previous = JSON.stringify(script(JSON.parse(original)));
  if (!original.includes(previous)) throw new Error('Cannot locate embedded screen script');
  const updated = original.replace(previous,()=>JSON.stringify(script(patch)));
  if (original !== updated) fs.writeFileSync(file,updated);
}
if (require.main === module) {
  const args = process.argv.slice(2);
  if (!args.length) {
    const patch = device();
    syncProject(patch);
    fs.writeFileSync(path.join(__dirname,'../tesser_mesh.amxd'),amxd(patch));
  } else {
    if (args.length !== 2 || !args[1].endsWith('.amxd')) {
      throw new Error('Usage: node tools/build.js [layout.json new-device.amxd]');
    }
    const data = JSON.parse(fs.readFileSync(args[0],'utf8').replace(/^\uFEFF/,''));
    fs.writeFileSync(args[1],amxd(device(),Mesh.serialize(Mesh.compile(data))),{flag:'wx'});
  }
}
module.exports = {amxd,device};
