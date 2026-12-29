/* Harta 3D a jocului. Unități: metri. x = est, z = sud, y = sus.
   Zidul trece prin pozițiile reale ale turnurilor și bastioanelor. Locurile din joc.json sunt puse după coordonate.
   Casele obișnuite sunt generate la întâmplare și acoperă locurile nedescoperite.
   Folosire: const h = Harta.porneste(element, date, {laAtingere(i){}}) */
{
const T=window.THREE;
const LA=45.6440,LO=25.5850,OX=560,OZ=400;/* originea hărții */
const pePlan=c=>[(c.lon-LO)*77800+30,(LA-c.lat)*111320+30];
/* model: raza curățată de case, înălțime, unghiul camerei, rotația implicită */
const MOD={castelului77:[25,19,.42,.715,1.02],weiss:[27,26,-2.3,.715,1.02],tesatori:[40,34,-1.35,.5],sforii:[21,20,-2.64,-.5,.82],sinagoga:[31,32,1.25,-.5,1.08],schei:[33,34,2.35,1.69,1.12],ecaterina:[24,52,2.3,1.2,1.2],graft:[27,40,-1.55,.36,1.15],neagra:[72,88,1.25,-.22],sfat:[60,78,1.1,.5],cetatuia:[66,46,-1.7,.35],casa:[27,26,-2.2,.715],turn:[20,40,-2.2,0],poarta:[24,52,-2.2,0],biserica:[60,70,1.25,-.2],statuie:[18,16,-2.2,0]};
const porneste=(el,date,cb={})=>{
const loc=l=>{const m=MOD[l.model]||MOD.casa,[x,y]=pePlan(l.coordonate),k=l.scara||1,q=(l.rotatie||0)*Math.PI/180;return{n:l.denumire,x,y,r:m[0]*k,h:m[1]*k,az:m[2]-q,pol:m[4]||1.22,ry:m[3]-q,k,mod:MOD[l.model]?l.model:'casa'}};
/* ultima intrare din LOC este clădirea de plecare (NS); nu are număr și răsare la începutul jocului */
const NS=date.locuri.length,LOC=[...date.locuri,{...date.start,model:date.start.model||'castelului77'}].map(loc);
const PL=pePlan(date.start.coordonate);
const mob=Math.min(innerWidth,innerHeight)<600,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},rr=(a,b)=>a+rnd()*(b-a);
const lerp=(a,b,t)=>a+(b-a)*t,S=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const X=x=>x-OX,Z=y=>y-OZ;
let R;try{R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch{return null}
let dpr=Math.min(devicePixelRatio||1,mob?1.75:2);R.setPixelRatio(dpr);R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;el.append(R.domElement);
const sc=new T.Scene,cam=new T.PerspectiveCamera(38,1,4,9000);sc.fog=new T.FogExp2(0xe3a878,.00042);
/* ---------- relief ---------- */
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=S(0,1,x-i),g=S(0,1,y-j);return lerp(lerp(hash(i,j),hash(i+1,j),f),lerp(hash(i,j+1),hash(i+1,j+1),f),g)};
const fbm=(x,y)=>vn(x,y)*.5+vn(x*2.1,y*2.1)*.27+vn(x*4.3,y*4.3)*.15+vn(x*9,y*9)*.08;
const A=[.755,-.656],B=[.656,.755];/* axa cetății și perpendiculara spre Tâmpa */
const H=(x,z)=>{const x0=x+OX,y0=z+OZ,px=x0-370,py=y0-856,d=px*B[0]+py*B[1],l=px*A[0]+py*A[1],n=fbm(x/170+9,z/170+4);
 let h=S(0,350,d)*(1-.72*S(430,1150,d))*355*Math.exp(-(((l-190)/640)**2))*(.74+.5*n);
 h+=S(160,-260,x0)*(1-.6*S(-300,-800,x0))*150*S(610,440,y0)*S(-700,-150,y0)*(.6+.75*n);
 h+=S(60,-500,x0)*S(700,1050,y0)*170*n+S(1150,1950,y0)*200*n;
 h+=S(330,62,Math.hypot(x0-586,(y0+573)*1.05))*64;/* dealul Straja */return h};
/* Țesători, Șchei, Ecaterinei, Fierari, Măcelari, Graft, turnul de nord, Poarta Vămii (aprox.), Poarta Vlahilor (aprox.), Tăbăcari, Lemnar, Vânători, Funari, Artelor */
const W=[[341,821],[140,568],[116,531],[103,398],[142,333],[210,188],[263,101],[385,-30],[800,95],[1050,206],[927,289],[652,482],[566,562],[413,719]],NW=W.length;
const inP=(x,y)=>{let c=false;for(let i=0,j=NW-1;i<NW;j=i++){const[a,b]=W[i],[d,e]=W[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const dW=(x,y)=>{let m=1e9;for(let i=0;i<NW;i++){const[a,b]=W[i],[c,d]=W[(i+1)%NW],u=c-a,v=d-b,t=Math.min(1,Math.max(0,((x-a)*u+(y-b)*v)/(u*u+v*v)));m=Math.min(m,Math.hypot(x-a-u*t,y-b-v*t))}return m};
/* ---------- texturi desenate ---------- */
const tex=(w,h,f,rep=true,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return t};
const grain=(g,w,h,a,n=5000)=>{for(let i=0;i<n;i++){g.fillStyle=rnd()<.5?`rgba(0,0,0,${rnd()*a})`:`rgba(255,240,215,${rnd()*a})`;const s=1+rnd()*4;g.fillRect(rnd()*w,rnd()*h,s,s*rr(.4,1.6))}};
const tigla=tex(256,256,(g,w,h)=>{g.fillStyle='#8f8580';g.fillRect(0,0,w,h);for(let y=0;y<16;y++)for(let x=-1;x<17;x++){const v=rr(150,255)|0,q=x*16+(y%2)*8;g.fillStyle=`rgb(${v},${v*rr(.9,.98)|0},${v*rr(.84,.95)|0})`;g.beginPath();g.moveTo(q,y*16);g.lineTo(q+15,y*16);g.lineTo(q+15,y*16+10);g.quadraticCurveTo(q+7.5,y*16+18,q,y*16+10);g.fill();g.fillStyle='#0006';g.fillRect(q,y*16,16,3)}grain(g,w,h,.18,2500)});
const piatra=tex(256,256,(g,w,h)=>{g.fillStyle='#6f675d';g.fillRect(0,0,w,h);for(let y=0;y<12;y++){let x=-rnd()*30;while(x<w){const q=rr(16,46),v=rr(135,215)|0;g.fillStyle=`rgb(${v},${v*.95|0},${v*.86|0})`;g.fillRect(x,y*21.33+1.5,q-2.5,18.5);x+=q}}grain(g,w,h,.22,7000)});
const tenc=tex(256,256,(g,w,h)=>{g.fillStyle='#ece6da';g.fillRect(0,0,w,h);grain(g,w,h,.07,7000);for(let i=0;i<26;i++){const x=rnd()*w,l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#5a4a3a12');l.addColorStop(1,'#5a4a3a00');g.fillStyle=l;g.fillRect(x,0,rr(3,16),h)}});
const dungi=tex(128,256,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#efe2c8':'#b2523a';g.fillRect(0,i*32,w,32);if(!(i%2)){g.fillStyle='#0002';for(let y=0;y<4;y++)g.fillRect(0,i*32+y*8,w,1)}}grain(g,w,h,.12,2500)});
/* fațade: culoare + hartă de lumini, 3 modele */
const fat=[0,1,2].map(k=>{const W0=256,cols=3,rows=2+(k===1),w0=[];const map=tex(W0,256,(g,w,h)=>{g.fillStyle='#f1ebdf';g.fillRect(0,0,w,h);grain(g,w,h,.07,5000);const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#3a2a2055');l.addColorStop(.1,'#3a2a2000');l.addColorStop(.72,'#3a2a2000');l.addColorStop(1,'#2a201888');g.fillStyle=l;g.fillRect(0,0,w,h);
 const rh=h/(rows+.25);for(let r=0;r<rows;r++){g.fillStyle='#fffaf0aa';g.fillRect(0,(r+1)*rh-3,w,4);g.fillStyle='#0003';g.fillRect(0,(r+1)*rh+1,w,2);for(let c=0;c<cols;c++){const x=(c+.5)*w/cols,y=r*rh+rh*.24,ww=27,hh=rh*.52;const dr=r===rows-1&&c===k;
  if(dr){g.fillStyle='#4a3020';g.fillRect(x-19,y,38,h-y);g.fillStyle='#2a1a10';g.fillRect(x-1,y,2,h-y);continue}
  g.fillStyle='#fbf6ea';g.fillRect(x-ww/2-6,y-6,ww+12,hh+13);g.fillStyle='#0004';g.fillRect(x-ww/2-7,y+hh+7,ww+14,3);const q=g.createLinearGradient(0,y,0,y+hh);q.addColorStop(0,'#1d2731');q.addColorStop(1,'#4c5a66');g.fillStyle=q;g.fillRect(x-ww/2,y,ww,hh);g.fillStyle='#efe6d4';g.fillRect(x-1.2,y,2.4,hh);g.fillRect(x-ww/2,y+hh*.36,ww,2.4);w0.push([x-ww/2,y,ww,hh])}}});
 const em=tex(W0,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);w0.forEach(([x,y,a,b],i)=>{if((i*7+k*3)%5<2){const q=g.createRadialGradient(x+a/2,y+b*.4,2,x+a/2,y+b/2,b);q.addColorStop(0,'#ffd694');q.addColorStop(1,'#a85316');g.fillStyle=q;g.fillRect(x,y,a,b);g.fillStyle='#1a0d04';g.fillRect(x+a/2-1.2,y,2.4,b);g.fillRect(x,y+b*.36,a,2.4)}})});return{map,em}});
const cadran=tex(256,256,(g)=>{g.fillStyle='#fdf6e2';g.beginPath();g.arc(128,128,126,0,7);g.fill();g.lineWidth=8;g.strokeStyle='#6d4a1e';g.stroke();g.translate(128,128);g.fillStyle='#1b1510';for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.fillRect(-5,-112,10,i%3===2?34:22)}g.rotate(-1);g.fillRect(-6,-66,12,76);g.rotate(2.2);g.fillRect(-4,-96,8,108)},false);
/* ---------- materiale ---------- */
const M=(o)=>new T.MeshStandardMaterial({roughness:.92,metalness:0,...o});
const mats={roof:()=>M({map:tigla,bumpMap:tigla,bumpScale:.8,color:0xa8705a}),roofD:()=>M({map:tigla,bumpMap:tigla,bumpScale:.8,color:0x86594a}),stone:()=>M({map:piatra,bumpMap:piatra,bumpScale:1.2,color:0xd9cbb0}),dark:()=>M({map:piatra,bumpMap:piatra,bumpScale:1,color:0x9c9a9c}),plaster:()=>M({map:tenc,color:0xc9bca6}),yellow:()=>M({map:tenc,color:0xe9b85e}),stripe:()=>M({map:dungi}),wood:()=>M({map:tenc,color:0x6b4327}),hole:()=>M({color:0x17120f}),glass:()=>M({color:0x2b3640,roughness:.25,emissive:0xffa742,emissiveIntensity:0}),clock:()=>M({map:cadran,emissive:0xffffff,emissiveMap:cadran,emissiveIntensity:0,transparent:true}),face:()=>M({map:fat[1].map,emissiveMap:fat[1].em,emissive:0xffffff,emissiveIntensity:0,color:0xf0c27a}),copper:()=>M({color:0x5d8f80,roughness:.6}),cream:()=>M({map:tenc,color:0xe6cf98}),soclu:()=>M({map:tenc,color:0x9a8578}),caram:()=>M({color:0x9c4636}),flori:()=>M({color:0xb8324f}),frunze:()=>M({color:0x4d6b35}),geam:()=>M({color:0x2b3640,roughness:.25}),roofO:()=>M({map:tigla,bumpMap:tigla,bumpScale:.8,color:0xc77f5e}),roofM:()=>M({map:tigla,bumpMap:tigla,bumpScale:.8,color:0x96594c}),gold:()=>M({color:0xffc860,metalness:.8,roughness:.3})};
const SZ={cream:14,soclu:14,roofO:6,roofM:6,roof:7,roofD:8,stone:9,dark:13,plaster:14,yellow:14,stripe:7,wood:8,face:[15,12]};
/* ---------- constructor de clădiri: adună triunghiuri pe material ---------- */
const lit=[],win=[];
class Bd{constructor(x,y,ry,s,own=true){this.b={};this.m=new T.Matrix4().compose(new T.Vector3(X(x),H(X(x),Z(y)),Z(y)),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry),new T.Vector3(s,s,s));this.own=own}
 add(k,g,x,y,z,ry=0,sx=1,sy=1,sz=1){const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry),new T.Vector3(sx,sy,sz)).premultiply(this.m);const q=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(m);(this.b[k]??=[]).push(q);return this}
 box(k,w,h,d,x=0,y=0,z=0,ry=0){return this.add(k,UB,x,y+h/2,z,ry,w,h,d)}
 roof(k,w,h,d,r,x=0,y=0,z=0,ry=0){return this.add(k,hip(r/w),x,y,z,ry,w,h,d)}
 cyl(k,r1,r2,h,n,x=0,y=0,z=0){return this.add(k,new T.CylinderGeometry(r1,r2,h,n),x,y+h/2,z)}
 arc(k,w,h,x,y,z,ry=0,pt=0){const s=new T.Shape;s.moveTo(-w/2,0);s.lineTo(-w/2,h-w/2);if(pt){s.quadraticCurveTo(-w/2,h-w*.1,0,h+w*.25);s.quadraticCurveTo(w/2,h-w*.1,w/2,h-w/2)}else s.absarc(0,h-w/2,w/2,Math.PI,0,true);s.lineTo(w/2,0);return this.add(k,new T.ShapeGeometry(s,8),x,y,z,ry)}
 wall(k,w,h,d,ho,x=0,y=0,z=0,ry=0){const s=new T.Shape([[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(p=>new T.Vector2(...p)));ho.forEach(([cx,ww,hh])=>{const p=new T.Path;p.moveTo(cx-ww/2,.01);p.lineTo(cx+ww/2,.01);p.lineTo(cx+ww/2,hh-ww/2);p.absarc(cx,hh-ww/2,ww/2,0,Math.PI,false);p.lineTo(cx-ww/2,.01);s.holes.push(p)});const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:10});g.translate(0,0,-d/2);return this.add(k,g,x,y,z,ry)}
 done(i=-1){const g=new T.Group,own=[];for(const k in this.b){let n=0;this.b[k].forEach(q=>n+=q.attributes.position.count);const p=new Float32Array(n*3),no=new Float32Array(n*3),uv=new Float32Array(n*2);let o=0;const a=new T.Vector3,b=new T.Vector3,c=new T.Vector3,e=new T.Vector3,f=new T.Vector3,u=new T.Vector3,v=new T.Vector3,s=SZ[k]||10,sx=s[0]||s,sy=s[1]||s;
  for(const q of this.b[k]){const P=q.attributes.position,U=q.attributes.uv;for(let j=0;j<P.count;j+=3){a.fromBufferAttribute(P,j);b.fromBufferAttribute(P,j+1);c.fromBufferAttribute(P,j+2);e.subVectors(b,a).cross(f.subVectors(c,a)).normalize();if(Math.abs(e.y)>.98)u.set(1,0,0);else u.set(e.z,0,-e.x).normalize();v.crossVectors(e,u);[a,b,c].forEach((w,t)=>{const r=o+t;w.toArray(p,r*3);e.toArray(no,r*3);if(k==='clock'){uv[r*2]=U.getX(j+t);uv[r*2+1]=U.getY(j+t)}else{uv[r*2]=w.dot(u)/sx;uv[r*2+1]=w.dot(v)/sy}});o+=3}}
  const G=new T.BufferGeometry;G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('normal',new T.BufferAttribute(no,3));G.setAttribute('uv',new T.BufferAttribute(uv,2));const m=mats[k](),h=new T.Mesh(G,m);h.castShadow=h.receiveShadow=true;g.add(h);
  if(k==='glass'||k==='face'||k==='clock')win.push([m,i,k==='clock'?1.3:k==='face'?1.5:2.2]);else if(i>=0&&k!=='hole'&&!k.startsWith('roof')){const y0=(new T.Vector3).setFromMatrixPosition(this.m).y;m.onBeforeCompile=q=>{q.vertexShader='varying float vH;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nvH=position.y-(${y0.toFixed(2)});`);q.fragmentShader='varying float vH;\n'+q.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=.16+1.15*exp(-max(vH,0.)/17.);')};m.customProgramCacheKey=()=>'h'+y0.toFixed(2);m.emissive.set(0xffa55c).multiply(m.color);m.emissiveMap=m.map;m.emissiveIntensity=0;own.push(m)}}
  if(i>=0){lit[i]=own;(lit[i].g=g).visible=false}sc.add(g);this.g=g;return this}}
const UB=new T.BoxGeometry(1,1,1),hc={};
/* acoperiș în patru ape; r = coama / lungime (1 = două ape, 0 = piramidă) */
const hip=r=>hc[r]??=(()=>{const a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],e=[-r/2,1,0],f=[r/2,1,0],t=[a,b,f,a,f,e,c,d,e,c,e,f,b,c,f,d,a,e,a,d,c,a,c,b];const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(t.flat(),3));const uv=[0,0,1.6,0,1.6,1,0,0,1.6,1,0,1,0,0,1.6,0,1.6,1,0,0,1.6,1,0,1,0,0,1,0,.5,1,0,0,1,0,.5,1,0,0,0,0,0,0,0,0,0,0,0,0];g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g})();
/* ---------- clădirile importante, după model ---------- */
const CL={
weiss:[1.15,b=>{b.box('face',30,12,13).roof('roof',32,8,15,24,0,12).box('face',13,12,24,-8.5,0,14).roof('roof',26,8,15,18,-8.5,12,15,Math.PI/2).box('stone',1.8,6,1.8,6,16,2)}],
tesatori:[1.12,b=>{for(let i=0;i<6;i++){const a=i*Math.PI/3,r=23;b.box('stone',27.5,15,3,Math.sin(a)*r,0,Math.cos(a)*r,a);b.box('wood',22,1,5,Math.sin(a)*(r-3.5),5.5,Math.cos(a)*(r-3.5),a).box('wood',22,1,5,Math.sin(a)*(r-3.5),10,Math.cos(a)*(r-3.5),a);for(let k=-2;k<3;k++)b.box('wood',.6,14,.6,Math.sin(a)*(r-6)+Math.cos(a)*k*4.6,0,Math.cos(a)*(r-6)-Math.sin(a)*k*4.6);b.roof('roof',29,5,9.5,26,Math.sin(a)*(r-2),15,Math.cos(a)*(r-2),a)}
 [[-1,1],[1,1]].forEach(([s])=>b.box('stone',9,24,9,s*22,0,13).roof('roofD',11,12,11,0,s*22,24,13).arc('hole',1.4,3,s*22,17,17.6).arc('hole',1.4,3,s*22,9,17.6));b}],
sinagoga:[1.25,b=>{b.box('stripe',18,14,30).roof('roof',32,6,19,30,0,14,0,Math.PI/2).box('stripe',11,19,3,0,0,15).roof('roof',4,4,12,3,0,19,15,Math.PI/2);[-1,1].forEach(s=>b.box('plaster',2.6,18,2.6,s*9,0,15.4).cyl('copper',0.2,1.7,3.4,10,s*9,18,15.4));b.arc('hole',4,8,0,0,16.6).add('glass',new T.CircleGeometry(3,20),0,14,16.62);for(const s of[-1,1])for(let k=0;k<4;k++)b.arc('glass',2,7,s*9.08,4,-11+k*6.5,s*Math.PI/2);[-5.8,5.8].forEach(x=>b.arc('glass',1.7,6,x*1.2,4,15.06));b}],
schei:[1.35,b=>{b.wall('plaster',42,14,9,[[-14,5,8],[14,5,8],[0,9,11.5]]).box('plaster',44,1.4,10.5,0,14).box('plaster',17,5,9.6,0,15).box('plaster',19,1,11,0,20).roof('plaster',19,4.5,11,19,0,21,0)}],
ecaterina:[1.5,b=>{b.wall('plaster',12,19,12,[[0,4.6,7.5]]).box('stone',13,1.2,13,0,0).roof('roof',14,20,14,0,0,19);[-1,1].forEach(x=>[-1,1].forEach(z=>b.box('plaster',3.4,7,3.4,x*5.4,16,z*5.4).roof('roof',4.5,8.5,4.5,0,x*5.4,23,z*5.4).arc('hole',.9,2,x*5.4,19,z*5.4+z*1.75,z>0?0:Math.PI)));b.arc('hole',1.6,3.2,-3,12,6.05).arc('hole',1.6,3.2,3,12,6.05).add('gold',new T.SphereGeometry(.7,10,8),0,39,0)}],
graft:[1.2,b=>{b.wall('stone',17,17,14,[[0,7,9]],0,0,0,Math.PI/2+.0).roof('roof',21,9,17,9,0,17,0,Math.PI/2);[-5,0,5].forEach(z=>[-1,1].forEach(s=>b.arc('hole',1.3,2.8,s*7.1,12,z,s*Math.PI/2)));b.box('stone',30,8,3,-18,0,0)}],
neagra:[1.18,b=>{b.box('dark',64,21,34,2).roof('roofD',68,26,37,58,2,21).box('dark',18,21,28,42).roof('roofD',26,20,30,16,42,21).cyl('dark',13.6,13.6,21,10,51).cyl('roofD',.5,15,19,10,51,21);
 for(let i=0;i<8;i++)for(const s of[-1,1]){const x=-26+i*8.2;b.box('dark',2,19,4,x-4.1,0,s*18.6).roof('dark',2,3.4,4,0,x-4.1,19,s*18.6);b.arc('glass',3.6,14,x,3.5,s*17.12,s>0?0:Math.PI,1);if(i%2)b.box('roofD',2.4,2.6,3,x,27,s*13.6).roof('roofD',3.2,2,3.6,0,x,29.6,s*13.6)}
 for(let i=0;i<5;i++){const a=.35+i*.61;b.arc('glass',3,14,51+Math.sin(a)*13.1,3.5,Math.cos(a)*13.1,a,1)}
 b.box('dark',16,46,16,-38).box('dark',17.4,1.6,17.4,-38,46).roof('roofD',18,9,18,0,-38,47.6).box('dark',5,6,5,-38,53).roof('roofD',6.2,11,6.2,0,-38,59).add('gold',new T.SphereGeometry(.8,10,8),-38,70.5,0);
 [[0,8.1,0],[8.1,0,Math.PI/2],[0,-8.1,Math.PI],[-8.1,0,-Math.PI/2]].forEach(([x,z,r])=>{b.add('clock',new T.CircleGeometry(3,24),-38+x,40,z,r).arc('hole',2.6,7,-38+x-(z?2.6:0),27,z-(x?2.6:0),r,1).arc('hole',2.6,7,-38+x+(z?2.6:0),27,z+(x?2.6:0),r,1)});b.arc('hole',4.6,10,-46.1,0,0,-Math.PI/2,1);
 b.box('plaster',4,4,4,10,0,34).cyl('copper',.9,1.5,5.5,8,10,4,34).add('copper',new T.SphereGeometry(.8,8,6),10,10.2,34)}],
sfat:[1.3,b=>{b.box('yellow',30,13,20).roof('roof',33,10,23,16,0,13).box('plaster',31,.9,21,0,6.6).box('yellow',9.5,43,9.5,0,0,8).box('plaster',10.6,1,10.6,0,30,8).box('plaster',10.8,1.2,10.8,0,43,8).roof('roof',12,8,12,0,0,44.2,8).box('yellow',4,6,4,0,48,8).roof('copper',5.6,9,5.6,0,0,54,8).add('gold',new T.SphereGeometry(.6,10,8),0,63.4,8);
 [[0,1,0],[1,0,Math.PI/2],[0,-1,Math.PI],[-1,0,-Math.PI/2]].forEach(([x,z,r])=>{b.add('clock',new T.CircleGeometry(3.1,24),x*4.82,37.6,8+z*4.82,r);b.arc('glass',1.6,4,x*4.8-z*1.8,25,8+z*4.8-x*1.8,r).arc('glass',1.6,4,x*4.8+z*1.8,25,8+z*4.8+x*1.8,r)});
 for(const s of[-1,1])for(let k=0;k<5;k++){if(s<0||k!==2)b.arc('hole',3,5,-12+k*6,0,s*10.05,s>0?0:Math.PI);if(s<0||k!==2)b.arc('glass',1.8,3.6,-12+k*6,8,s*10.05,s>0?0:Math.PI)}for(const s of[-1,1])for(let k=0;k<3;k++)b.arc('glass',1.8,3.6,s*15.05,8,-6+k*6,s*Math.PI/2);b}],
sforii:[1,b=>{b.box('face',30,11,9,0,0,-5.7).roof('roof',31.5,7,11,28,0,11,-5.9).box('face',30,12,9,0,0,5.7).roof('roof',31.5,7,11,28,0,12,5.9)}],
cetatuia:[1.12,b=>{const q=30;b.box('plaster',2*q,11,3,0,0,q).box('plaster',2*q,11,3,0,0,-q).box('plaster',3,11,2*q,q).box('plaster',3,11,2*q,-q);b.box('stone',2*q+4,3,3.8,0,0,q).box('stone',2*q+4,3,3.8,0,0,-q).box('stone',3.8,3,2*q+4,q).box('stone',3.8,3,2*q+4,-q);
 [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([x,z])=>{const a=Math.atan2(x,z);b.box('stone',17,12,17,x*(q+4),0,z*(q+4),a).box('stone',18,1.2,18,x*(q+4),12,z*(q+4),a).cyl('plaster',2.3,2.3,5,8,x*(q+12.5),11,z*(q+12.5)).cyl('roof',.1,3.2,5,8,x*(q+12.5),16,z*(q+12.5))});
 b.box('plaster',46,9,9,0,0,-q+8).roof('roof',48,7,12,38,0,9,-q+8).box('plaster',9,9,34,-q+8,0,4).roof('roof',36,7,12,28,-q+8,9,4,Math.PI/2).cyl('stone',9,9.6,19,18,4,0,2).cyl('roofD',.3,11,8,18,4,19,2).box('plaster',12,16,8,0,0,q).roof('roof',14,8,10,3,0,16,q).arc('hole',4,7.5,0,0,q+4.06).arc('hole',1.6,3,0,10.5,q+4.06);
 for(let k=-3;k<4;k++)b.arc('glass',1.5,3.2,k*6,4,-q+12.55);for(let k=0;k<4;k++)b.arc('hole',1.6,3.4,-24+k*5,6,q+1.6)}],
turn:[1.2,b=>{b.box('stone',12,26,12).box('stone',13.4,1.4,13.4,0,26).roof('roof',15,13,15,0,0,27.4);[0,1,2,3].forEach(k=>b.arc('hole',1.6,3.4,Math.sin(k*Math.PI/2)*6.05,18,Math.cos(k*Math.PI/2)*6.05,k*Math.PI/2))}],
biserica:[1.1,b=>{b.box('plaster',36,13,17,6).roof('roof',39,13,20,34,6,13).box('plaster',9,30,9,-16).roof('roofD',11,16,11,0,-16,30);for(const s of[-1,1])for(let k=0;k<5;k++)b.arc('glass',2.2,7,-5+k*6,3.5,s*8.56,s>0?0:Math.PI,1);[0,1,2,3].forEach(k=>b.arc('hole',2,5,-16+Math.sin(k*Math.PI/2)*4.55,22,Math.cos(k*Math.PI/2)*4.55,k*Math.PI/2))}],
statuie:[1,b=>{b.box('stone',7,1.2,7).box('plaster',4,5,4,0,1.2).cyl('copper',.8,1.5,6,10,0,6.2).add('copper',new T.SphereGeometry(.9,10,8),0,13,0)}]};
/* Strada Castelului 77, după fotografiile aeriene: corp la stradă, aripă lungă în spate, acoperiș în L */
CL.castelului77=[1.3,b=>{const y=8.4,q=13.2,f=10,tri=(k,...p)=>{const v=[];for(let i=1;i<p.length-1;i++){let t=[p[0],p[i],p[i+1]];const[a,c,d]=t,ny=(c[2]-a[2])*(d[0]-a[0])-(c[0]-a[0])*(d[2]-a[2]);if(ny<0)t=[a,d,c];v.push(...t.flat())}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v,3));b.add(k,g,0,0,0)};
 b.box('cream',15,y,9,0,0,5.5).box('cream',9,y,11,3,0,-4.5).box('soclu',15.3,1.2,9.3,0,0,5.5).box('soclu',9.3,1.2,11,3,0,-4.6);
 b.box('plaster',15.7,.4,9.7,0,y-.4,5.5).box('plaster',9.7,.4,11.4,3,y-.4,-4.5);
 const A=[-8.1,y,10.6],B=[8.1,y,10.6],Cc=[8.1,y,-10.6],Dd=[-2.1,y,-10.6],E=[-2.1,y,.9],F=[-8.1,y,.9],P=[-3,q,5.75],Q=[3,q,5.75],W2=[3,q,-10.6];
 tri('roofO',A,B,Q,P);tri('roofO',F,A,P);tri('roofM',B,Cc,W2,Q);tri('roofO',F,P,Q,E);tri('roofO',E,Q,W2,Dd);
 {const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([7.5,y,-10,-1.5,y,-10,3,q-.3,-10],3));b.add('cream',g,0,0,0)}
 /* o fereastră: n = lățimea canatului; pe fața dată de rotația ry și distanța d */
 const pe=(ry,u,d)=>[Math.sin(ry)*d+Math.cos(ry)*u,Math.cos(ry)*d-Math.sin(ry)*u],fe=(ry,u,d,lum)=>{const[x,z]=pe(ry,u,d),[x1,z1]=pe(ry,u,d+.08),[x2,z2]=pe(ry,u,d+.3);b.box('plaster',1.75,3.2,.2,x,2.1,z,ry).box(lum?'glass':'geam',1.2,2.65,.2,x1,2.35,z1,ry).box('plaster',.1,2.65,.12,x2-Math.sin(ry)*.12,2.35,z2-Math.cos(ry)*.12,ry).box('plaster',1.2,.1,.12,x2-Math.sin(ry)*.12,4.15,z2-Math.cos(ry)*.12,ry);return[x2,z2]},sus=(ry,u,d)=>{const[x,z]=pe(ry,u,d);b.box('plaster',1.7,1.45,.2,x,6.25,z,ry);[-.38,.38].forEach(e=>{const[a,c]=pe(ry,u+e,d+.08);b.box('glass',.5,1,.2,a,6.48,c,ry)})},fr=(ry,u,d,w)=>{const[x,z]=pe(ry,u,d+.2);b.box('caram',w,.16,.5,x,5.3,z,ry).roof('caram',.5,.55,w,.5,x,5.44,z,ry+Math.PI/2)};
 [[-5.1,1],[-.45,0],[3.35,1],[5.35,0]].forEach(([u,l])=>{const[x,z]=fe(0,u,f+.02,l);b.box('frunze',1.4,.3,.5,x,1.85,z).box('flori',1.45,.32,.55,x,2.1,z+.02);sus(0,u,f+.02)});fr(0,-5.1,f,2.3);fr(0,-.45,f,2.3);fr(0,4.35,f,4.2);
 for(let k=0;k<5;k++){fe(Math.PI/2,-8+k*3.9,7.52,k%2);fr(Math.PI/2,-8+k*3.9,7.5,2.2);sus(Math.PI/2,-8+k*3.9,7.52)}
 [-7.6,-4].forEach((u,k)=>{fe(-Math.PI/2,-u-2,7.52,k);sus(-Math.PI/2,-u-2,7.52)});
 for(let k=0;k<8;k++){const h=1.35+k*.84,w=k%2?.5:.85;[[-7.5+w/2,10.03],[7.5-w/2,10.03]].forEach(([x,z])=>b.box('soclu',w,.42,.14,x,h,z));[-2.75,1.6].forEach(x=>b.box('soclu',k%2?.45:.7,.36,.12,x,h,10.03));b.box('soclu',.14,.42,w,7.53,h,10-w/2).box('soclu',.14,.42,w,-7.53,h,10-w/2)}
 [-2.35,7.2].forEach(x=>b.box('soclu',.14,7,.14,x,1,10.15));
 [[-3,5.75],[3,5.75],[3,-1.5],[5.8,2]].forEach(([x,z],k)=>b.box('plaster',1.1,k===3?2.2:1.9,.8,x,k===3?10:12.3,z).box('caram',1.25,.18,.95,x,k===3?12.2:14.2,z));
 b.box('plaster',4.4,5.6,5,-3.6,0,-2.4).box('roofM',2.4,.3,3,-3.1,5.6,-3).box('geam',.1,1.5,1.6,-5.85,2.6,-2.4);
 b.box('plaster',.35,2.6,19,9.8,0,0).box('roofM',2,.25,19,8.7,2.6,0).box('plaster',5,2.5,.4,-10.2,0,9.4)}];
CL.casa=CL.weiss;CL.poarta=CL.ecaterina;
LOC.forEach((l,i)=>{const[k,f]=CL[l.mod],b=new Bd(l.x,l.y,l.ry,k*l.k);f(b);b.done(i)});
/* Turnul Alb, Turnul Negru, zidurile */
const TA=[155,154],TN=[84,330];
new Bd(...TA,0,1.3).cyl('plaster',9,9.6,19,16).cyl('roof',.4,10.6,5,16,0,19).arc('hole',1.3,3,0,12,9.4).arc('hole',1.3,3,9.3,11,0,Math.PI/2).done();
new Bd(...TN,.2,1.3).box('dark',10,13,10).roof('copper',10.4,5,10.4,0,0,13).done();
const zid=LOC.map(()=>null);
{const nou=()=>{const b=new Bd(400,450,0,1);b.m.identity();return b},baza=nou(),pe=(x,y,m)=>{const i=LOC.findIndex(l=>Math.hypot(x-l.x,y-l.y)<l.r*m);return i<0?baza:zid[i]??=nou()};
 for(let i=0;i<NW;i++){const[p,q]=W[i],[r,s]=W[(i+1)%NW],L=Math.hypot(r-p,s-q),a=-Math.atan2(s-q,r-p),n=Math.ceil(L/18);for(let k=0;k<n;k++){const t=(k+.5)/n,x=p+(r-p)*t,y=q+(s-q)*t,h=H(X(x),Z(y)),b=pe(x,y,.72);b.box('stone',L/n+.3,16,2.6,X(x),h-5,Z(y),a);for(let c=0;c<4;c++)b.box('stone',2.2,1.7,2.6,X(x)+(c-1.5)*L/n/4*Math.cos(a),h+11,Z(y)-(c-1.5)*L/n/4*Math.sin(a),a)}
 const b=pe(p,q,.9),h=H(X(p),Z(q));b.box('stone',11,20,11,X(p),h-3,Z(q),a).roof('roof',13.5,9,13.5,0,X(p),h+17,Z(q),a)}baza.done();zid.forEach((b,i)=>{if(b)zid[i]=b.done().g})}
/* ---------- case generate ---------- */
const casa=[],lamp=[];const EX=LOC.map(l=>[l.x,l.y,l.r]);
{const O=[560,400];for(let k=-30;k<24;k++){for(const[off,side]of[[0,-1],[19,1]]){let l=-1050+rnd()*10,run=0;const q=k*42+off;while(l<1000){const w=rr(9,16);if(run>95+rnd()*50){run=0;l+=9;continue}const c=l+w/2,x=O[0]+A[0]*c+B[0]*q,y=O[1]+A[1]*c+B[1]*q,i=inP(x,y),d=dW(x,y),h0=H(X(x),Z(y));let ok=Math.hypot(x-TA[0],y-TA[1])>26&&Math.hypot(x-TN[0],y-TN[1])>24;let ex=-1,dm0=1;EX.forEach((e,i)=>{const q=Math.hypot(x-e[0],y-e[1])/e[2];if(q<dm0){dm0=q;ex=i}});{/* locul liber din fața clădirii de plecare, ca să i se vadă fațada */const l=LOC[NS],a=x-l.x,c=y-l.y,u=a*Math.cos(l.ry)-c*Math.sin(l.ry),w=a*Math.sin(l.ry)+c*Math.cos(l.ry);if(ex<0&&l.mod==='castelului77'&&Math.abs(u)<24&&w>0&&w<37)ex=NS}if(i)ok&&=d>13&&h0<4;else ok&&=d>34&&d<430&&h0<16&&rnd()<.72-d/900&&!(x<150&&y<500);
   if(ok)casa.push({x:X(x),z:Z(y),y:h0,w:w*1.02,d:rr(11,13.5),h:i?rr(7.5,12.5):rr(4.5,8),i,ex});l+=w;run+=w}}
  for(let l=-640;l<640;l+=34){const q=k*42+30.5,x=O[0]+A[0]*l+B[0]*q,y=O[1]+A[1]*l+B[1]*q;if(inP(x,y)&&dW(x,y)>9)lamp.push([X(x),Z(y)])}}
}
const ax=Math.atan2(-A[1],A[0]),dm=new T.Object3D,cl=new T.Color,PAL=['#f0d9a4','#e8b97a','#e3a58c','#c9d0b4','#e9e2d2','#d8c3a4','#c4ccd2','#dba86a','#efcfb0'],RP=['#a8705a','#96604e','#b57d62','#85574a','#9d6d58','#7d5a4e'];
const uh=new T.BoxGeometry(1,1,1);uh.translate(0,.5,0);
fat.forEach((f,k)=>{const L=casa.filter((_,i)=>i%3===k),m=M({map:f.map,emissiveMap:f.em,emissive:0xffffff,emissiveIntensity:0}),I=new T.InstancedMesh(uh,m,L.length);win.push([m,-1,1.25]);L.forEach((c,i)=>{dm.position.set(c.x,c.y-1,c.z);dm.rotation.set(0,ax,0);dm.scale.set(c.w,c.h+1,c.d);dm.updateMatrix();I.setMatrixAt(i,dm.matrix);(c.im??=[]).push([I,i,dm.matrix.clone()]);I.setColorAt(i,cl.set(PAL[rnd()*9|0]))});I.castShadow=I.receiveShadow=true;sc.add(I)});
{const I=new T.InstancedMesh(hip(1),mats.roof(),casa.length),Q=new T.InstancedMesh(uh,M({map:piatra,color:0xb08a72}),casa.length);I.material.color.set(0xffffff);casa.forEach((c,i)=>{c.r=c.d*rr(.5,.68);dm.rotation.set(0,ax,0);dm.position.set(c.x,c.y+c.h,c.z);dm.scale.set(c.w+.5,c.r,c.d+1.8);dm.updateMatrix();I.setMatrixAt(i,dm.matrix);c.im.push([I,i,dm.matrix.clone()]);I.setColorAt(i,cl.set(RP[rnd()*6|0]));const t=rr(-.3,.3)*c.w;c.cx=c.x+Math.cos(ax)*t;c.cz=c.z-Math.sin(ax)*t;dm.position.set(c.cx,c.y+c.h+c.r*.55,c.cz);dm.scale.set(1.3,c.r*.75,1.3);dm.updateMatrix();Q.setMatrixAt(i,dm.matrix);c.im.push([Q,i,dm.matrix.clone()])});I.castShadow=I.receiveShadow=Q.castShadow=true;sc.add(I,Q)}
/* ---------- teren și caldarâm ---------- */
{const g=new T.PlaneGeometry(5200,5200,mob?190:240,mob?190:240);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);x=Math.sign(x)*Math.abs(x)**1.35/2600**.35;z=Math.sign(z)*Math.abs(z)**1.35/2600**.35;p.setX(i,x);p.setZ(i,z);const h=H(x,z);p.setY(i,h-.25);const n=fbm(x/60,z/60);cl.set('#76804a').lerp(new T.Color('#2f3a20'),S(3,20,h)).lerp(new T.Color('#8c7340'),n*.5);cl.toArray(c,i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();const m=new T.Mesh(g,M({vertexColors:true,map:tex(256,256,(q,w,h)=>{q.fillStyle='#e6e6e6';q.fillRect(0,0,w,h);grain(q,w,h,.3,9000)})}));m.material.map.repeat.set(160,160);m.receiveShadow=true;sc.add(m)}
let solE;{const s=mob?1536:2048,k=s/1120,to=(g)=>{g.setTransform(k,0,0,k,0,k*160)};
 const poly=(g,q)=>{g.beginPath();W.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
 const map=tex(s,s,(g)=>{to(g);g.lineJoin='round';poly(g);g.lineWidth=22;g.strokeStyle='#6d7a48';g.stroke();g.fillStyle='#a08e78';g.fill();g.save();poly(g);g.clip();for(let i=0;i<34000;i++){const v=rr(90,190)|0;g.fillStyle=`rgba(${v},${v*.9|0},${v*.78|0},.45)`;g.fillRect(90+rnd()*980,-50+rnd()*890,rr(.8,2.4),rr(.8,1.8))}
  for(const c of casa)if(c.i&&c.ex<0){g.save();g.translate(c.x+OX,c.z+OZ);g.rotate(-ax);const q=g.createLinearGradient(0,-c.d/2-5,0,c.d/2+5);q.addColorStop(0,'#0000');q.addColorStop(.25,'#120b08cc');q.addColorStop(.75,'#120b08cc');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(-c.w/2-1,-c.d/2-5,c.w+2,c.d+10);g.restore()}
  g.restore();g.strokeStyle='#53707a';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(92,560);g.quadraticCurveTo(80,430,122,330);g.quadraticCurveTo(180,190,250,82);g.quadraticCurveTo(300,0,360,-60);g.stroke();g.strokeStyle='#b3a389';g.lineWidth=5;g.beginPath();g.moveTo(104,556);g.quadraticCurveTo(92,430,132,334);g.quadraticCurveTo(192,190,254,92);g.stroke();},false);
 solE=tex(s/2,s/2,(g)=>{g.fillStyle='#000';g.fillRect(0,0,s,s);g.setTransform(k/2,0,0,k/2,0,k*80);g.globalCompositeOperation='lighter';for(const[x,z]of lamp){const q=g.createRadialGradient(x+OX,z+OZ,.5,x+OX,z+OZ,15);q.addColorStop(0,'#ffb765');q.addColorStop(.3,'#8a4a1c');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(x+OX-16,z+OZ-16,32,32)}},false);
 const g=new T.PlaneGeometry(1120,1120,112,112);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){p.setX(i,p.getX(i)+0);p.setZ(i,p.getZ(i)+0);p.setY(i,H(p.getX(i),p.getZ(i))+.35)}g.computeVertexNormals();
 const m=new T.Mesh(g,M({map,transparent:true,emissive:0xffffff,emissiveMap:solE,emissiveIntensity:0,polygonOffset:true,polygonOffsetFactor:-2}));m.receiveShadow=true;m.renderOrder=1;sc.add(m);win.push([m.material,-1,.85])}
/* ---------- pădure ---------- */
{const N=mob?17000:20000,g=new T.IcosahedronGeometry(1,mob?0:1),fr=tex(256,256,(q,w,h)=>{q.fillStyle='#3a3a3a';q.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=rr(90,255)|0;q.fillStyle=`rgb(${v},${v},${v*.88|0})`;q.beginPath();q.ellipse(rnd()*w,rnd()*h,rr(3,8),rr(2,4),rnd()*3,0,7);q.fill()}q.globalCompositeOperation='destination-out';for(let i=0;i<330;i++){q.beginPath();q.ellipse(rnd()*w,rnd()*h,rr(3,9),rr(2,6),rnd()*3,0,7);q.fill()}}),p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.9+.22*hash(Math.round(x*9)+3,Math.round(y*9)+Math.round(z*9)*7);p.setXYZ(i,x*k,y*k*1.18+.75,z*k);const v=S(-.9,1.1,y)*.85+.15;c[i*3]=c[i*3+1]=c[i*3+2]=v}g.setAttribute('color',new T.BufferAttribute(c,3));{const q=g.attributes.normal,v=new T.Vector3;for(let i=0;i<p.count;i++){v.set(p.getX(i),p.getY(i)-.75,p.getZ(i)).normalize();q.setXYZ(i,v.x,v.y,v.z)}}
 const I=new T.InstancedMesh(g,M({vertexColors:true,map:fr,alphaTest:.5,side:T.DoubleSide}),N),TC=['#46562c','#56632f','#3d5031','#6b6432','#8a6a35','#7d5630','#4c5c30','#34482f'].map(x=>new T.Color(x));let n=0,q=0;while(n<N&&q++<N*30){const near=q%9,x=near?rr(-840,900):rr(-1900,1900),z=near?rr(-1150,900):rr(-2000,1900),h=H(x,z),mx=x+OX,my=z+OZ;if(h<5&&!(rnd()<.012&&!inP(mx,my)&&dW(mx,my)>14&&dW(mx,my)<500))continue;if(Math.hypot(mx-TA[0],my-TA[1])<26||Math.hypot(mx-TN[0],my-TN[1])<24||Math.hypot(mx-586,my+573)<88||dW(mx,my)<8)continue;if(EX.some(e=>Math.hypot(mx-e[0],my-e[1])<e[2]*.75))continue;const s=h<5?rr(3.5,6):rr(5.5,10)*(near?1:1.7);dm.position.set(x,h-s*.25,z);dm.rotation.set(0,rnd()*6.3,0);dm.scale.set(s*rr(.8,1.1),s*rr(.9,1.35),s*rr(.8,1.1));dm.updateMatrix();I.setMatrixAt(n,dm.matrix);const a=fbm(x/120+30,z/120);I.setColorAt(n,cl.copy(TC[Math.min(7,(a*5.2+rnd()*3.6)|0)]).multiplyScalar(rr(1.05,1.6)));n++}fr.repeat.set(3,2);I.count=n;I.receiveShadow=true;I.frustumCulled=false;sc.add(I)}
/* ---------- literele de pe Tâmpa ---------- */
const sgn=(()=>{const t=tex(1024,192,(g,w,h)=>{g.font='800 158px "Alegreya Sans",Arial,sans-serif';g.textAlign='center';g.fillStyle='#fff';g.letterSpacing='22px';g.fillText('BRAȘOV',w/2,146)},false),m=new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.25,side:T.DoubleSide,fog:true});const l=150,d=285,bx=370-OX+B[0]*d+A[0]*l,bz=856-OZ+B[1]*d+A[1]*l;let bh=0;for(let u=-105;u<=105;u+=7)for(let w=-60;w<=8;w+=8)bh=Math.max(bh,H(bx+A[0]*u+B[0]*w,bz+A[1]*u+B[1]*w));const o=new T.Mesh(new T.PlaneGeometry(190,36),m);o.position.set(bx,bh+24,bz);o.rotation.y=Math.atan2(-B[0],-B[1]);o.visible=false;sc.add(o);m.o=o;return m})();
/* ---------- munții din zare ---------- */
const munti=[];for(let r=0;r<3;r++){const n=180,g=new T.BufferGeometry,p=[],id=[],D=2900+r*900;for(let i=0;i<=n;i++){const a=i/n*6.2832,h=(fbm(Math.cos(a)*3+r*7+9,Math.sin(a)*3+20)*.85+.25*fbm(Math.cos(a)*12+40,Math.sin(a)*12+r))*(420+r*330)*(.55+.6*S(-.6,.9,Math.sin(a)));p.push(Math.cos(a)*D,-60,Math.sin(a)*D,Math.cos(a)*D,h,Math.sin(a)*D);if(i<n){const k=i*2;id.push(k,k+1,k+2,k+1,k+3,k+2)}}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);const m=new T.MeshBasicMaterial({side:T.DoubleSide,fog:false});munti.push(m);const o=new T.Mesh(g,m);o.renderOrder=-5+(-r);sc.add(o)}
/* ---------- cer ---------- */
const U={top:{value:new T.Color},hor:{value:new T.Color},glow:{value:new T.Color},sun:{value:new T.Vector3},n:{value:0},tm:{value:0}};
const cer=new T.Mesh(new T.SphereGeometry(7500,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform vec3 top,hor,glow,sun;uniform float n,tm;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*v(p);p=p*2.07+3.1;a*=.5;}return s;}
void main(){vec3 e=normalize(d);float y=max(e.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.62,y),.62));float s=max(dot(e,normalize(sun)),0.);c+=glow*(pow(s,5.)*.45+pow(s,60.)*.8)+glow*smoothstep(.9994,.9998,s)*6.*(1.-n);
vec2 q=e.xz/(y+.14);float k=fb(q*vec2(.9,1.9)+tm*.004);float m=smoothstep(.5,.78,k)*smoothstep(.02,.2,y);vec3 cc=mix(top*1.3+hor*.25,hor*1.15+glow*.55,smoothstep(.85,.5,k)*(.35+.65*pow(s*.5+.5,2.)));c=mix(c,cc,m*.8);
float st=step(.9975,h(floor(e.xz/(y+.35)*190.)));c+=st*n*(1.-m)*smoothstep(.05,.4,y)*.8*h(floor(e.zx*90.));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));cer.renderOrder=-10;sc.add(cer);
/* ---------- lumini ---------- */
const soare=new T.DirectionalLight(0xffffff,3),hemi=new T.HemisphereLight(0xffffff,0x6b5a45,1);soare.shadow.mapSize.set(mob?2048:3072,mob?2048:3072);Object.assign(soare.shadow.camera,{left:-580,right:580,top:580,bottom:-580,near:100,far:2900});soare.shadow.bias=-.0006;soare.shadow.normalBias=1.1;sc.add(soare,soare.target,hemi);
const halo=tex(128,128,(g)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#ffffff');q.addColorStop(.12,'#ffffffaa');q.addColorStop(.4,'#ffffff2a');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.fillRect(0,0,128,128)},false);
const pts=(a,size,col,o={})=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(a,3));const m=new T.PointsMaterial({map:halo,size,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending,...o}),p=new T.Points(g,m);p.renderOrder=5;p.frustumCulled=false;sc.add(p);return p};
const felin=pts(lamp.flatMap(([x,z])=>[x,H(x,z)+5,z]),13,0xffa04a);
/* fum din hornuri */
const FN=mob?10:16,FP=9,fum=(()=>{const c=[];let k=0;while(c.length<FN){k+=53;const h=casa[k%casa.length];if(h.i)c.push(h)}const p=pts(new Array(FN*FP*3).fill(0),20,0xcbb9ae,{blending:T.NormalBlending,opacity:.16});p.c=c;return p})();
const fumPas=t=>{const a=fum.geometry.attributes.position;fum.c.forEach((c,i)=>{for(let j=0;j<FP;j++){const u=((t*.035+j/FP+i*.37)%1);a.setXYZ(i*FP+j,c.cx+u*u*46+Math.sin(u*9+i)*2,c.y+c.h+c.r+3+u*52,c.cz-u*u*24)}});a.needsUpdate=true};
/* ceață joasă */
const ceata=[];for(let i=0;i<9;i++){const m=new T.SpriteMaterial({map:halo,transparent:true,opacity:.1,depthWrite:false}),s=new T.Sprite(m);s.scale.set(rr(420,760),rr(60,110),1);s.position.set(rr(-700,500),rr(14,40),rr(-900,900));s.renderOrder=4;s.x0=s.position.x;sc.add(s);ceata.push(s)}
/* ---------- lumina: 0 = zi, 1 = seară ----------
   Ambele sunt gândite să lase detaliile clădirilor vizibile. si/hi = forța soarelui și a cerului, e = expunerea. */
const K=[{top:'#2c6fb8',hor:'#c4d8e6',glow:'#fff0cf',fog:'#b9cbd6',sun:'#fff0d6',si:4.1,hs:'#cfe0f5',hi:2.1,m:['#7f93a6','#9aadbb','#b3c4ce'],e:1.12},{top:'#20407c',hor:'#d08a72',glow:'#e8784a',fog:'#6e7594',sun:'#d5d6ff',si:2.9,hs:'#a3b4e6',hi:3,m:['#3d466c','#5a5d80','#7f7590'],e:1.4}].map(k=>({...k,...Object.fromEntries(['top','hor','glow','fog','sun','hs'].map(q=>[q,new T.Color(k[q])])),m:k.m.map(x=>new T.Color(x))}));
let ora=0,oraT=0,noapte=0;const gl=LOC.map(()=>0),des=new Set,av=LOC.map(()=>0);
const pune=()=>{const t=ora,a=K[0],b=K[1],c=q=>cl.copy(a[q]).lerp(b[q],t);U.top.value.copy(c('top'));U.hor.value.copy(c('hor'));U.glow.value.copy(c('glow'));sc.fog.color.copy(c('fog'));soare.color.copy(c('sun'));hemi.color.copy(c('hs'));hemi.intensity=lerp(a.hi,b.hi,t);R.toneMappingExposure=lerp(a.e,b.e,t);munti.forEach((m,j)=>m.color.copy(a.m[j]).lerp(b.m[j],t));
 noapte=S(.35,1,ora);U.n.value=ora*.35;const el=lerp(.82,.66,ora),az=lerp(2.3,2.3,ora),v=new T.Vector3(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el));
 soare.position.copy(v).multiplyScalar(1400).add(soare.target.position);soare.intensity=lerp(a.si,b.si,t);U.sun.value.set(Math.cos(2.62),lerp(.9,-.06,ora),Math.sin(2.62));
 felin.material.opacity=S(.4,1,ora)*.8;felin.material.size=14;sgn.color.setScalar(lerp(.85,1.1,noapte));ceata.forEach(s=>{s.material.color.copy(sc.fog.color).multiplyScalar(1.25);s.material.opacity=lerp(.05,.11,ora)});fum.material.color.copy(sc.fog.color).lerp(new T.Color(0xffffff),.25);R.shadowMap.needsUpdate=true;lumini()};
const lumini=()=>{win.forEach(([m,i,k])=>m.emissiveIntensity=k*(i<0?noapte:Math.max(noapte*.55,gl[i]*(.12+1.05*noapte))));lit.forEach((L,i)=>L.forEach(m=>m.emissiveIntensity=gl[i]*(.02+.5*noapte)+(L.fl||0)*.9))};
/* ---------- petice de piață, sclipiri, drum, semne ---------- */
const pav=tex(512,512,(g,w)=>{const q=g.createRadialGradient(256,256,190,256,256,256);g.fillStyle='#b5a48c';g.fillRect(0,0,w,w);for(let r=10;r<256;r+=13){g.strokeStyle='#7d6c5777';g.lineWidth=2;g.beginPath();g.arc(256,256,r,0,7);g.stroke()}grain(g,w,w,.16,9000);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');g.globalCompositeOperation='destination-in';g.fillStyle=q;g.fillRect(0,0,w,w)},false);
const pet=LOC.map(l=>{const g=new T.PlaneGeometry(l.r*2.1,l.r*2.1,18,18);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+X(l.x),H(p.getX(i)+X(l.x),p.getZ(i)+Z(l.y))+.7,p.getZ(i)+Z(l.y));g.computeVertexNormals();const m=new T.Mesh(g,M({map:pav,color:0xc4b8a8,transparent:true,opacity:0,depthWrite:false,emissive:0xffa55c,emissiveMap:pav,emissiveIntensity:0,polygonOffset:true,polygonOffsetFactor:-4}));m.receiveShadow=true;m.renderOrder=2;m.visible=false;sc.add(m);return m});
const raza=LOC.map(l=>{const s=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xffb45e,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));s.position.set(X(l.x),H(X(l.x),Z(l.y))+l.h*.5,Z(l.y));s.scale.setScalar(l.h*4.5);s.renderOrder=6;s.visible=false;sc.add(s);return s});
const casaT=LOC.map((_,i)=>casa.filter(c=>c.ex===i));
/* f: 0 = ascuns, 1 = descoperit */
const m0=new T.Matrix4,arata=(i,f)=>{const e=f*f*(3-2*f),l=LOC[i],g=lit[i].g;g.visible=f>0;g.position.y=-(1-e)*l.h*1.15;pet[i].visible=f>0;pet[i].material.opacity=S(.1,.7,f);if(zid[i])zid[i].visible=f<.35;
 for(const c of casaT[i])for(const[I,k,m]of c.im){m0.copy(m);const q=1-S(0,.45,f);m0.elements[13]-=(1-q)*30;if(q<=0)m0.makeScale(0,0,0);I.setMatrixAt(k,m0);I.instanceMatrix.needsUpdate=true}
 const b=Math.sin(Math.min(1,f)*Math.PI);raza[i].visible=b>.01;raza[i].material.opacity=b*.75;lit[i].fl=b;R.shadowMap.needsUpdate=true};
const drum=pts([0,-99,0],9,0xffc774,{depthTest:false,opacity:.85});
const refaDrum=()=>{const a=[],o=[{x:PL[0],y:PL[1]},...[...des].sort((x,y)=>x-y).map(i=>LOC[i])];for(let i=1;i<o.length;i++){const p=o[i-1],q=o[i],L=Math.hypot(q.x-p.x,q.y-p.y);for(let d=6;d<L;d+=11){const t=d/L,x=X(lerp(p.x,q.x,t)),z=Z(lerp(p.y,q.y,t));a.push(x,H(x,z)+4,z)}}drum.geometry.setAttribute('position',new T.Float32BufferAttribute(a.length?a:[0,-99,0],3));mk.forEach((m,i)=>m.hidden=!des.has(i));mS.hidden=false;puls.visible=!des.size};
const puls=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xffc070,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending}));puls.position.set(X(PL[0]),H(X(PL[0]),Z(PL[1]))+LOC[NS].h+7,Z(PL[1]));puls.renderOrder=6;sc.add(puls);
const semne=document.createElement('div');semne.className='semne';el.append(semne);
const semn=(c,t,a,f)=>{const b=document.createElement('button');b.className='m '+c;b.innerHTML=`<i>${t}</i>`;b.setAttribute('aria-label',a);b.onclick=e=>{e.stopPropagation();f()};b.onpointerdown=e=>e.stopPropagation();semne.append(b);return b};
const mk=LOC.map((l,i)=>i===NS?document.createElement('button'):semn('on',date.locuri[i].numar,l.n,()=>cb.laAtingere?.(i))),mS=semn('st','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 22V3M6 4h12l-3 4 3 4H6"/></svg>','Plecare - '+date.start.denumire,()=>{const v=et.hidden;et.hidden=!v;if(v){et.style.marginLeft=0;const r=et.getBoundingClientRect(),z=el.getBoundingClientRect(),a=z.left+insL+8,b=z.right-8;et.style.marginLeft=(r.left<a?a-r.left:r.right>b?b-r.right:0)+'px'}}),et=document.createElement('span');et.className='et';et.hidden=true;et.textContent='Plecare - '+date.start.denumire;mS.append(et);
/* ---------- camera ---------- */
const C={az:-2.05,pol:1.17,r:900,t:new T.Vector3(-20,20,-40)},G0={az:-2.05,pol:1.17,r:900,t:C.t.clone()};let cur=-1,anim=null,treaz=0,insB=0,insL=0;let LW=1,LH=1;
const portret=()=>LW-insL<(LH-insB)*1.15,trezeste=(ms=3000)=>treaz=Math.max(treaz,performance.now()+ms);
const umbra=(x,z)=>{const t=soare.target.position;if(t.x!==x||t.z!==z){t.set(x,0,z);soare.target.updateMatrixWorld();pune()}};
const acasa=()=>{cur=-1;const p=portret()||insB>99;G0.r=p?(insB>99?1750:1600):1080;G0.pol=p?1.1:1.2;G0.az=-2.15;G0.t.set(p?-90:-20,p?0:20,p?-40:-20);umbra(0,0);mk.forEach(m=>m.classList.remove('cur'));trezeste()};
const laLoc=i=>{const l=LOC[i],y=H(X(l.x),Z(l.y));G0.t.set(X(l.x),y+l.h*.36,Z(l.y));{const f=Math.tan(cam.fov*Math.PI/360),v=f*(LH-insB)/LH,o=f*(LW-insL)/LH;G0.r=Math.max(l.h*.72/v,l.r*1.05/o,l.h*2.4)+l.r}G0.pol=l.pol;let a=l.az;while(a-C.az>Math.PI)a-=6.2832;while(a-C.az<-Math.PI)a+=6.2832;G0.az=a;Z(l.y)<-560?umbra(X(l.x),Z(l.y)):umbra(0,0);trezeste()};
const alege=i=>{cur=i;laLoc(i);mk.forEach((m,j)=>m.classList.toggle('cur',j===i))};
const laStart=()=>{cur=-1;G0.t.set(X(PL[0]),12,Z(PL[1]));G0.r=insB>99?520:portret()?380:260;G0.pol=1.08;G0.az=-2.3;umbra(0,0);trezeste()};
const P=new Map;let pd=0,mid=null;
const pan=(dx,dy)=>{const k=G0.r*.0013,s=Math.sin(G0.az),c=Math.cos(G0.az);/* imaginea urmează degetele, în toate direcțiile */G0.t.x+=(-dx*s-dy*c)*k;G0.t.z+=(dx*c-dy*s)*k;G0.t.x=Math.max(-520,Math.min(560,G0.t.x));G0.t.z=Math.max(-1050,Math.min(480,G0.t.z))};
el.onpointerdown=e=>{et.hidden=true;trezeste();try{el.setPointerCapture(e.pointerId)}catch{}P.set(e.pointerId,[e.clientX,e.clientY,e.button]);pd=0;mid=null;intro=0};
el.onpointermove=e=>{const p=P.get(e.pointerId);if(!p)return;trezeste();const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;if(P.size===1){if(p[2]===2||e.shiftKey)pan(dx,dy);else{G0.az+=dx*.0052;G0.pol=Math.max(.25,Math.min(1.47,G0.pol-dy*.004))}}else if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pd)zoom(pd/d);if(mid)pan(m[0]-mid[0],m[1]-mid[1]);pd=d;mid=m}};
el.onpointerup=el.onpointercancel=e=>{P.delete(e.pointerId);pd=0;mid=null};el.oncontextmenu=e=>e.preventDefault();
const zoom=k=>{G0.r=Math.max(70,Math.min(2100,G0.r*k))};el.addEventListener('wheel',e=>{e.preventDefault();trezeste();zoom(Math.exp(e.deltaY*.001))},{passive:false});
el.tabIndex=0;el.onkeydown=e=>{const k={ArrowLeft:()=>G0.az-=.15,ArrowRight:()=>G0.az+=.15,ArrowUp:()=>G0.pol=Math.max(.25,G0.pol-.08),ArrowDown:()=>G0.pol=Math.min(1.47,G0.pol+.08),'+':()=>zoom(.85),'=':()=>zoom(.85),'-':()=>zoom(1.18),Escape:()=>cb.laInchidere?.()}[e.key];if(k){trezeste();e.preventDefault();k()}};
let intro=calm?0:1;const v3=new T.Vector3;
const cadru=(dt,t)=>{const k=1-Math.exp(-dt*(intro?.9:cur>=0?2.2:4));C.az+=(G0.az-C.az)*k;C.pol+=(G0.pol-C.pol)*k;C.r+=(G0.r-C.r)*k;C.t.lerp(G0.t,k);
 if(anim){anim.t+=dt;const f=Math.min(1,Math.max(0,(anim.t-anim.d)/2.6));if(f>0||av[anim.i])arata(anim.i,av[anim.i]=f);if(f>=1){const g=anim.gata;anim=null;lumini();g?.()}trezeste(800)}
 if(Math.abs(oraT-ora)>.004){ora+=(oraT-ora)*(1-Math.exp(-dt*.9));if(Math.abs(oraT-ora)<=.004)ora=oraT;pune();trezeste(600)}
 const s=Math.sin(C.pol);cam.position.set(C.t.x+Math.cos(C.az)*s*C.r,C.t.y+Math.cos(C.pol)*C.r,C.t.z+Math.sin(C.az)*s*C.r);const g=H(cam.position.x,cam.position.z)+22;if(cam.position.y<g)cam.position.y=g;cam.lookAt(C.t);cer.position.copy(cam.position);
 let ch=!!anim;gl.forEach((g,i)=>{const w=des.has(i)||i===NS&&av[NS]>0?1:0;if(Math.abs(w-g)>.002){gl[i]+=(w-g)*(1-Math.exp(-dt*2));ch=true}});if(ch)lumini();
 drum.material.opacity+=((cur>=0?0:.85)-drum.material.opacity)*k;puls.scale.setScalar(C.r*(.045+.012*Math.sin(t*2.4)));puls.material.opacity=cur>=0?.25:.9;
 U.tm.value=t;if(!calm)fumPas(t);ceata.forEach((s,i)=>s.position.x=s.x0+Math.sin(t*.02+i)*60);
 cam.updateMatrixWorld();const pz=(m,x,y,z)=>{v3.set(x,y,z).project(cam);const v=v3.z<1&&Math.abs(v3.x)<1&&Math.abs(v3.y)<1;m.style.visibility=v?'visible':'hidden';if(v)m.style.transform=`translate(${(v3.x*.5+.5)*LW}px,${(-v3.y*.5+.5)*LH}px)`};
 LOC.forEach((l,i)=>{if(des.has(i))pz(mk[i],X(l.x),H(X(l.x),Z(l.y))+l.h*(cur===i?1.16:1)+4,Z(l.y))});pz(mS,X(PL[0]),puls.position.y,Z(PL[1]));R.render(sc,cam)};
const vedere=()=>{cam.clearViewOffset();cam.aspect=LW/LH;cam.fov=portret()?46:38;cam.setViewOffset(LW,LH,-insL/2,insB/2,LW,LH);cam.updateProjectionMatrix();trezeste()};
const mar=()=>{LW=el.clientWidth||innerWidth;LH=el.clientHeight||innerHeight;R.setSize(LW,LH,false);vedere();if(cur<0&&!P.size)acasa()};const ro=new ResizeObserver(mar);ro.observe(el);
/* fotografie a unui loc, făcută din harta 3D (pentru mozaic și ceață) */
const poza=i=>{const o=ora,a=av[i],v=des.has(i),d=drum.visible,pv=puls.visible,l=LOC[i],gi=gl[i],tp=soare.target.position.clone();ora=0;if(Z(l.y)<-560)soare.target.position.set(X(l.x),0,Z(l.y));else soare.target.position.set(0,0,0);soare.target.updateMatrixWorld();gl[i]=.6;arata(i,1);pune();drum.visible=puls.visible=false;
 const c=new T.PerspectiveCamera(36,800/520,4,9000),y=H(X(l.x),Z(l.y)),r=Math.max(2.1*l.h,2.6*l.r)+30;const hz=Math.sin(l.pol)*r;c.position.set(X(l.x)+Math.cos(l.az)*hz,0,Z(l.y)+Math.sin(l.az)*hz);c.position.y=Math.max(y+l.h*.4+r*Math.cos(l.pol),H(c.position.x,c.position.z)+16);c.lookAt(X(l.x),y+l.h*.42,Z(l.y));cer.position.copy(c.position);R.setPixelRatio(1);R.setSize(800,520,false);R.render(sc,c);const u=R.domElement.toDataURL('image/jpeg',.86);
 ora=o;gl[i]=gi;soare.target.position.copy(tp);soare.target.updateMatrixWorld();arata(i,a);pune();drum.visible=d;puls.visible=pv;R.setPixelRatio(dpr);R.setSize(LW,LH,false);trezeste();return u};
/* ---------- pornire ---------- */
mar();LOC.forEach((_,i)=>arata(i,0));refaDrum();pune();fumPas(0);acasa();Object.assign(C,{az:G0.az,pol:G0.pol,r:G0.r});C.t.copy(G0.t);if(intro){C.az-=.9;C.pol=1.34;C.r*=1.25}
let last=0,sum=0,nr=0,run=true;const bucla=now=>{if(!run)return;requestAnimationFrame(bucla);if(now>treaz&&now-last<110)return;/* economie de baterie: când nu se întâmplă nimic, 9 cadre pe secundă */const dt=Math.min(now>treaz?.12:.05,(now-last)/1000||.016);if(!document.hidden){if(now<treaz){sum+=now-last;nr++;if(nr===50){if(last>4000&&sum/nr>30&&dpr>.9){dpr=Math.max(.9,dpr*.8);R.setPixelRatio(dpr);R.setSize(LW,LH,false)}sum=nr=0}}cadru(dt,now/1000)}last=now};
const pune2=v=>{oraT=v;trezeste()};
requestAnimationFrame(bucla);
return{alege,acasa,laStart,poza,
 /* pune direct starea (la încărcarea progresului) */
 seteaza(l,st=av[NS]>0){des.clear();l.forEach(i=>des.add(i));LOC.forEach((_,i)=>{av[i]=des.has(i)||i===NS&&st?1:0;gl[i]=av[i];arata(i,av[i])});anim=null;refaDrum();pune()},
 /* clădirea de plecare răsare la începutul jocului */
 rasare(gata){cur=NS;laLoc(NS);if(calm){arata(NS,av[NS]=1);trezeste();gata?.()}else anim={i:NS,t:0,d:2,gata}},
 /* animația de descoperire */
 descopera(i,gata){if(anim){arata(anim.i,av[anim.i]=1);anim=null}des.add(i);refaDrum();alege(i);if(calm){arata(i,av[i]=1);trezeste();gata?.()}else{anim={i,t:0,d:1.3,gata}}},
 lumina(v,acum){if(acum){ora=oraT=v;pune()}pune2(v)},litere(v){sgn.o.visible=v;trezeste()},margini(b,l){insB=b;insL=l;vedere();if(cur>=0)laLoc(cur)},
 sari(){intro=0;ora=oraT;if(anim){arata(anim.i,av[anim.i]=1);const g=anim.gata;anim=null;g?.()}des.forEach(i=>gl[i]=1);gl[NS]=av[NS];pune();for(const k of['az','pol','r'])C[k]=G0[k];C.t.copy(G0.t)},
 cadru,opreste(){run=false},distruge(){run=false;ro.disconnect();R.dispose();R.domElement.remove();semne.remove()},info:()=>[R.info.render.triangles,R.info.render.calls,casa.length,casaT.map(c=>c.length)]};
};
window.Harta={porneste:(...a)=>{if(!T)return null;try{return porneste(...a)}catch(e){console.error(e);return null}},pePlan,modele:Object.keys(MOD)};
}
