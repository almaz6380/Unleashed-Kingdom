// Speerschleuder Stufe 1: Bogen vom hinteren Ende ans vordere (zur Speerspitze) setzen, gespiegelt; Schnittstellen hinten mit flachen Deckeln schließen
// node bogen-versetzen.mjs speerschleuder-s1.glb (30.000 Flächen) ziel.glb
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'; import { dequantize, unweld, weld } from '@gltf-transform/functions';
await MeshoptDecoder.ready; const [,, ein, aus]=process.argv;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const d=await io.read(ein); await d.transform(dequantize(),unweld());
const p=d.getRoot().listMeshes()[0].listPrimitives()[0],A=['POSITION','NORMAL','TEXCOORD_0'].map(s=>p.getAttribute(s));
const o=[[],[],[]], cut=.085, arm=c=>c[0]>.33&&c[0]<.8&&c[1]>(c[0]>.68?.04:-.02)&&(c[0]<.7||Math.abs(c[2])>.2);
const push=v=>v.forEach((x,k)=>o[k].push(...x)); let kante=new Map(), n=0; const key=q=>q.map(x=>x.toFixed(5)).join();
for(let t=0;t<A[0].getCount();t+=3){const e=[0,1,2].map(i=>A.map(a=>a.getElement(t+i,[])));const c=[0,1,2].map(k=>(e[0][0][k]+e[1][0][k]+e[2][0][k])/3), im=arm(c), z=Math.abs(c[2]);
 if(im&&z>.07){n++;for(const i of[0,2,1])push([[-e[i][0][0]+.16,e[i][0][1],e[i][0][2]],[-e[i][1][0],e[i][1][1],e[i][1][2]],e[i][2]])}
 if(!(im&&z>cut)) e.forEach(push);
 else for(let i=0;i<3;i++){const a=e[i],b=e[(i+1)%3],k=key(a[0])+'|'+key(b[0]),r=key(b[0])+'|'+key(a[0]);if(kante.has(r))kante.delete(r);else kante.set(k,[a,b])}}
// offene Ränder: Fächer zum Mittelpunkt je zusammenhängendem Ring
const nach=new Map([...kante.values()].map(([a,b])=>[key(a[0]),[a,b]])); let ringe=0;
while(nach.size){const [s]=nach.keys();const R=[];let k=s;while(nach.has(k)){const [a,b]=nach.get(k);nach.delete(k);R.push([a,b]);k=key(b[0])} if(R.length<3)continue; ringe++;
 const m=[0,1,2].map(j=>R.reduce((q,[a])=>q+a[0][j],0)/R.length), N=[0,0,Math.sign(m[2])], u=R[0][0][2];
 for(const [a,b] of R) push2([a[0],b[0],m],N,u)}
function push2(q,N,u){const x=(a,b)=>a.map((v,i)=>v-b[i]),e=x(q[1],q[0]),f=x(q[2],q[0]);const nz=e[0]*f[1]-e[1]*f[0];const r=nz*N[2]>0?q:[q[0],q[2],q[1]];r.forEach(v=>push([v,N,u]))}
console.log('Dreiecke Bogen',n,'Ringe',ringe,'gesamt',o[0].length/9);
const B=d.getRoot().listBuffers()[0]; ['POSITION','NORMAL','TEXCOORD_0'].forEach((s,k)=>p.setAttribute(s,d.createAccessor().setType(k==2?'VEC2':'VEC3').setArray(new Float32Array(o[k])).setBuffer(B))); p.setIndices(null); o[0].forEach((x,i)=>o[0][i]=x*.5); p.getAttribute('POSITION').setArray(new Float32Array(o[0]));   // auf 1 m Länge wie die anderen Modelle
  await d.transform(weld()); await io.write(aus,d);
