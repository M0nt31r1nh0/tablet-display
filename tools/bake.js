import {THREE,tex,mk,grain} from '../character.js';import {pair,OUT} from '../people.js';import {backdrop,floor} from '../backdrops.js';
const FPS=14,CX=0,CY=40,CW=512,CH=556,SS=2,W=1024,H=600;window.stat={done:0,total:0,bytes:0,err:null};
const ren=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});ren.setPixelRatio(1);
const cam=new THREE.PerspectiveCamera(28,1536/H,.1,30);cam.position.set(0,1.2,5.1);cam.lookAt(0,.93,0);
const view=(x,y,w,h,k)=>{ren.setSize(w*k,h*k,false);cam.setViewOffset(1536*k,H*k,(512+x)*k,y*k,w*k,h*k)};
const blob=(c,t,q)=>new Promise(r=>c.toBlob(r,t,q));
const put=async(n,c,t,q)=>{const b=await blob(c,t,q);const r=await fetch('http://localhost:8124/'+n,{method:'POST',body:b});if(!r.ok)throw Error(n);stat.done++;stat.bytes+=b.size;document.querySelector('#s').textContent=stat.done+' / '+stat.total};
const S=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function lights(){const h=new THREE.HemisphereLight('#dfe6ee','#6a5a48',1.95),s=new THREE.DirectionalLight('#ffecd2',2),r=new THREE.DirectionalLight('#8fb4d8',.9);s.position.set(-2.2,3,3.5);r.position.set(3,2,-2);return [h,s,r]}
const [fc,fg]=(()=>{const c=document.createElement('canvas');c.width=CW;c.height=CH;return [c,c.getContext('2d',{willReadFrequently:true})]})();
export async function outfit(k){let meta='';const sc=new THREE.Scene(),[h,s,r]=lights();sc.add(h,s,r);const man=pair(k),pose=man.userData.pose;let L=1;sc.add(man);view(CX,CY,CW,CH,SS);ren.setClearColor(0,0);
 const shot=async n=>{ren.render(sc,cam);fg.clearRect(0,0,CW,CH);fg.imageSmoothingQuality='high';fg.drawImage(ren.domElement,0,0,CW,CH);
  // keep only the part with the figure in it: the tablet then unpacks each frame about twice as fast
  const d=fg.getImageData(0,0,CW,CH).data;let x0=CW,x1=0,y0=CH,y1=0;for(let y=0;y<CH;y++)for(let x=0;x<CW;x++)if(d[(y*CW+x)*4+3]>2){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  const [c,g]=mk(x1-x0+1,y1-y0+1);g.drawImage(fc,-x0,-y0);meta+=`${n} ${CX+x0} ${CY+y0}\n`;await put(`o/${k}/${n}.webp`,c,'image/webp',.86)};
 const p=n=>String(n).padStart(2,'0'),lit=l=>{L=l;h.intensity=1.95*(.1+.9*L);s.intensity=2*L;r.intensity=.9+(1-L)*2.2};lit(1);
 for(let i=0;i<=40;i++){const x=i/20-1;pose({x});await shot('i'+p(i))}
 for(let i=0;i<22;i++){pose({spin:1-i/21});await shot('s'+p(i))}
 for(let i=0;i<56;i++){const w=.1+i/FPS,t=1-Math.pow(1-S((w-.35)/1),2);lit(S((w-.15)/1.15));pose({light:L,turn:t,wave:S((w-1.05)/.45)*(1-S((w-3.3)/.6)),w});await shot('w'+p(i))}
 const q=await fetch(`http://localhost:8124/o/${k}/meta.txt`,{method:'POST',body:meta});if(!q.ok)throw Error('meta '+k)}
export async function backs(){view(0,0,W,H,1);const [c,g]=mk(W,H),[gr,gg]=mk(160,160);grain(gg,160,160,5200,.13);
 for(const city of ['Espinho','Aveiro','Porto'])for(const m of ['clear','cloud','rain','night']){const sc=new THREE.Scene();
  const bk=new THREE.Mesh(new THREE.PlaneGeometry(9.8,3.68),new THREE.MeshBasicMaterial({map:tex(backdrop(city,m))}));bk.position.set(2.45,1.2,-2.3);const fl=new THREE.Mesh(new THREE.PlaneGeometry(9.8,4.9),new THREE.MeshBasicMaterial({map:tex(floor(city,m))}));fl.rotation.x=-Math.PI/2;fl.position.set(2.45,0,.15);
  const [q,z]=mk(128,128),a=z.createRadialGradient(64,64,4,64,64,62);a.addColorStop(0,'rgba(0,0,0,.72)');a.addColorStop(1,'rgba(0,0,0,0)');z.fillStyle=a;z.fillRect(0,0,128,128);sc.add(bk,fl);for(const x of [-.262,.27]){const sh=new THREE.Mesh(new THREE.PlaneGeometry(.8,.6),new THREE.MeshBasicMaterial({map:tex(q),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.set(x,.004,.03);sc.add(sh)}
  ren.render(sc,cam);g.drawImage(ren.domElement,0,0);
  let l=g.createLinearGradient(0,450,0,600);l.addColorStop(0,'rgba(0,0,0,0)');l.addColorStop(1,'rgba(0,0,0,.76)');g.fillStyle=l;g.fillRect(0,450,W,150);
  l=g.createLinearGradient(512,0,1024,0);l.addColorStop(0,'rgba(9,14,21,0)');l.addColorStop(90/512,'rgba(9,14,21,.32)');l.addColorStop(1,'rgba(9,14,21,.4)');g.fillStyle=l;g.fillRect(512,0,512,600);
  const [n,ng]=mk(512,600);ng.fillStyle=ng.createPattern(gr,'repeat');ng.fillRect(0,0,512,600);ng.globalCompositeOperation='destination-in';l=ng.createLinearGradient(0,0,110,0);l.addColorStop(0,'rgba(0,0,0,0)');l.addColorStop(1,'rgba(0,0,0,.22)');ng.fillStyle=l;ng.fillRect(0,0,512,600);g.drawImage(n,512,0);
  await put(`bg/${city}_${m}.jpg`,c,'image/jpeg',.93)}}
// Game lettering as small pictures, so the tablet needs no extra font.
export async function letters(){await document.fonts.load('62px "Russo One"');await document.fonts.ready;let meta='';
 const one=async(n,t,size,col,pad=8)=>{const [m,mg]=mk(4,4);mg.font=`${size}px "Russo One"`;const w=Math.ceil(mg.measureText(t).width);const [c,g]=mk(w+pad*2,Math.ceil(size*1.15)+pad*2);g.font=mg.font;g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=6;g.shadowOffsetY=2;g.fillStyle=col;g.fillText(t,pad,pad+size*.9);meta+=`${n} ${w} ${pad}\n`;await put(`ui/${n}.png`,c,'image/png')};
 for(const ch of '0123456789')await one('d'+ch,ch,62,'#f7f7f4');await one('colon',':',62,'#f7f7f4');await one('deg','°',62,'#f7f7f4');await one('minus','-',62,'#f7f7f4');
 for(const c of ['Espinho','Aveiro','Porto'])await one(c,c,38,'#f7f7f4');await one('missions','Missions',23,'#f3eee2',4);await one('completed','Completed',19,'#9ddb9f',4);
 const r=await fetch('http://localhost:8124/ui/meta.txt',{method:'POST',body:meta});if(!r.ok)throw Error('meta')}
export async function icon(){const sc=new THREE.Scene();sc.add(...lights());const man=pair('cool');sc.add(man);man.userData.pose({});sc.background=new THREE.Color('#c98a35');view(154,70,210,210,2);ren.render(sc,cam);const [c,g]=mk(96,96);g.drawImage(ren.domElement,0,0,96,96);await put('ui/icon.png',c,'image/png')}
window.go=async()=>{const K=Object.keys(OUT);stat.total=K.length*119+12+18+1;try{await letters();await icon();await backs();for(const k of K)await outfit(k);stat.ok=1}catch(e){stat.err=String(e.stack||e)}};
