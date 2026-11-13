// tris.mjs <file.glb> -> triangle count (reads only the JSON chunk; never executes anything from the file)
import fs from 'node:fs';
const b=fs.readFileSync(process.argv[2]);const len=b.readUInt32LE(12);const j=JSON.parse(b.subarray(20,20+len).toString('utf8'));
let t=0;const inst=new Map();for(const n of j.nodes||[])if(n.mesh!==undefined)inst.set(n.mesh,(inst.get(n.mesh)||0)+1);
(j.meshes||[]).forEach((m,i)=>{for(const p of m.primitives){if((p.mode??4)!==4)continue;const c=p.indices!==undefined?j.accessors[p.indices].count:j.accessors[p.attributes.POSITION].count;t+=(c/3)*(inst.get(i)||1)}});
console.log(Math.round(t));
