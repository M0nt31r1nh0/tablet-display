// Low-poly, texture-painted figure in the style of early-2000s console games.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]};
export const tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
export function grain(g,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle=rnd()<.5?`rgba(0,0,0,${a*rnd()})`:`rgba(255,255,255,${a*rnd()*.8})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2.5,1+rnd()*2.5)}}
// Rings run bottom to top: [y, x, z, rx, rz]. u=.5 faces the viewer.
export function loft(rings,seg=16,sq=1){
 const p=[],uv=[],ix=[],n=rings.length,y0=rings[0][0],y1=rings[n-1][0];
 const pw=v=>Math.sign(v)*Math.pow(Math.abs(v),sq);
 rings.forEach(([y,x,z,rx,rz])=>{for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2;p.push(x-pw(Math.sin(a))*rx,y,z-pw(Math.cos(a))*rz);uv.push(i/seg,(y-y0)/(y1-y0))}});
 const s=seg+1;for(let j=0;j<n-1;j++)for(let i=0;i<seg;i++){const a=j*s+i;ix.push(a,a+1,a+s+1,a,a+s+1,a+s)}
 for(const [j,up] of [[0,0],[n-1,1]]){const c=p.length/3,[y,x,z]=rings[j];p.push(x,y,z);uv.push(.5,up);for(let i=0;i<seg;i++){const a=j*s+i;up?ix.push(a,a+1,c):ix.push(a+1,a,c)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const N=g.attributes.normal;for(let j=0;j<n;j++){const a=j*s,b=a+seg,v=new THREE.Vector3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}
 return g}
const mesh=(g,m)=>new THREE.Mesh(g,m);
const mat=(c)=>new THREE.MeshLambertMaterial(typeof c==='string'?{color:c}:{map:tex(c)});
function cloth(col,kind){ // generic fabric with folds
 const [c,g]=mk(256,256);g.fillStyle=col;g.fillRect(0,0,256,256);
 if(kind==='denim'){for(let i=0;i<256;i+=2){g.fillStyle=`rgba(255,255,255,${rnd()*.06})`;g.fillRect(i,0,1,256)}const h=g.createRadialGradient(128,90,5,128,90,75);h.addColorStop(0,'rgba(210,225,240,.28)');h.addColorStop(1,'rgba(210,225,240,0)');g.fillStyle=h;g.fillRect(0,0,256,256)}
 if(kind==='knit')for(let y=0;y<256;y+=5){g.fillStyle='rgba(0,0,0,.13)';g.fillRect(0,y,256,2)}
 if(kind==='plaid'){for(let i=0;i<256;i+=42){g.fillStyle='rgba(20,20,35,.38)';g.fillRect(i,0,17,256);g.fillRect(0,i,256,17);g.fillStyle='rgba(255,235,200,.4)';g.fillRect(i+28,0,3,256);g.fillRect(0,i+28,256,3)}}
 if(kind==='swirl'){const P=['#d98a35','#8e2f3f','#e8b9a8','#d9b54a','#b9543c','#f3ebe0'];g.lineCap='round';for(let i=0;i<30;i++){g.strokeStyle=P[i%6];g.lineWidth=9+rnd()*17;const x=rnd()*256,y=rnd()*256;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+60*rnd(),y-50,x+70,y+70*rnd(),x+20-60*rnd(),y+80);g.stroke()}}
 folds(g,256,256,13);grain(g,256,256,2600,.1);return c}
function folds(g,w,h,n){g.save();g.filter='blur(4px)';for(let i=0;i<n;i++){const x=rnd()*w,y=rnd()*h,l=30+rnd()*70;for(const [o,c] of [[0,'rgba(0,0,0,.3)'],[6,'rgba(255,255,255,.13)']]){g.strokeStyle=c;g.lineWidth=5;g.beginPath();g.moveTo(x,y+o);g.quadraticCurveTo(x+l*.5,y+o+14*(rnd()-.3),x+l,y+o+22*(rnd()-.5));g.stroke()}}g.restore()}
function torsoTex(o){const S=512,[c,g]=mk(S,S),b=cloth(o.color,o.fabric);g.drawImage(b,0,0,256,256);g.drawImage(b,256,0,256,256);g.drawImage(b,0,256,256,256);g.drawImage(b,256,256,256,256);
 const line=(pts,col='rgba(0,0,0,.55)',w=3)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
 const poly=(pts,f)=>{g.fillStyle=f;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
 const k=o.kind;
 if(o.inner){const wd=k==='coat'?34:26,ib=cloth(o.inner,'knit');g.save();g.beginPath();g.moveTo(256-wd-18,0);g.lineTo(256+wd+18,0);g.lineTo(256+wd*.75,S);g.lineTo(256-wd*.75,S);g.closePath();g.clip();g.drawImage(ib,130,0,256,512);g.restore();
  for(const s of [-1,1]){line([[256+s*(wd+18),0],[256+s*wd*.75,S]],'rgba(0,0,0,.6)',7);line([[256+s*(wd+23),0],[256+s*(wd*.75+5),S]],'rgba(255,255,255,.28)',2)}}
 if(k==='tee'){line([[214,70],[236,92],[256,98],[276,92],[298,70]],'rgba(0,0,0,.32)',4);line([[0,500],[S,500]],'rgba(0,0,0,.25)',2)}
 if(k==='shirt'){line([[256,60],[256,S]],'rgba(0,0,0,.45)',2);for(let y=130;y<S;y+=66){g.fillStyle='#efe6d4';g.beginPath();g.arc(264,y,4.5,0,7);g.fill()}for(const s of [-1,1])poly([[256,96],[256+s*38,128],[256+s*52,66],[256+s*24,44]],o.trim||'#e8dcc6');line([[296,210],[344,210],[344,272],[320,282],[296,272],[296,210]])}
 if(k==='hoodie'){poly([[196,350],[316,350],[340,460],[172,460]],'rgba(0,0,0,.16)');line([[196,350],[316,350],[340,460],[172,460],[196,350]],'rgba(0,0,0,.45)');line([[236,82],[233,190]],'#e9e2d2',4);line([[276,82],[280,178]],'#e9e2d2',4);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(0,478,S,34)}
 if(k==='jacket'||k==='rain'||k==='coat'){for(const s of [-1,1]){poly([[256+s*62,350],[256+s*122,340],[256+s*122,362],[256+s*62,372]],'rgba(0,0,0,.28)');line([[256+s*62,350],[256+s*122,340]],'rgba(255,255,255,.22)',2)}}
 if(k==='coat')for(const s of [-1,1]){poly([[256+s*30,60],[256+s*82,120],[256+s*66,150],[256+s*80,165],[256+s*26,330]],'rgba(0,0,0,.24)');line([[256+s*82,120],[256+s*66,150],[256+s*80,165],[256+s*26,330]],'rgba(0,0,0,.5)',2)}
 if(k==='rain'){line([[256,40],[256,S]],'rgba(0,0,0,.4)',3);line([[272,40],[272,S]],'rgba(255,255,255,.35)',2);for(let y=110;y<S;y+=80){g.fillStyle='#4a4330';g.beginPath();g.arc(264,y,7,0,7);g.fill()}}
 if(k==='puffer'){for(let y=50;y<S;y+=58){const q=g.createLinearGradient(0,y,0,y+58);q.addColorStop(0,'rgba(0,0,0,.5)');q.addColorStop(.35,'rgba(255,255,255,.2)');q.addColorStop(1,'rgba(0,0,0,.38)');g.fillStyle=q;g.fillRect(0,y,S,58)}line([[256,30],[256,S]],'#1a1a1a',6);line([[256,30],[256,S]],'#c9c2b0',2)}
 if(k==='crew'){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,474,S,38);line([[0,52],[S,52]],'rgba(0,0,0,.4)',4)}
 if(k==='halter'){g.fillStyle=o.skin;g.fillRect(0,0,S,150);g.save();g.beginPath();g.moveTo(214,0);g.lineTo(298,0);g.lineTo(372,152);g.lineTo(140,152);g.closePath();g.clip();g.drawImage(b,60,-160,400,400);g.restore();line([[214,0],[140,152]],'rgba(90,40,30,.55)',4);line([[298,0],[372,152]],'rgba(90,40,30,.55)',4);poly([[238,0],[274,0],[256,62]],o.skin);line([[0,330],[S,330]],'rgba(70,30,30,.4)',5)}
 const sh=g.createLinearGradient(0,0,S,0);[[0,.0],[.25,.36],[.36,0],[.64,0],[.75,.36],[1,0]].forEach(([p,a])=>sh.addColorStop(p,`rgba(0,0,0,${a})`));g.fillStyle=sh;g.fillRect(0,0,S,S);
 const v=g.createLinearGradient(0,0,0,S);v.addColorStop(0,'rgba(255,255,255,.08)');v.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=v;g.fillRect(0,0,S,S);return c}
// The two people. Proportions are relative to a 1.855 m base figure and scaled to real height in people.js.
const WHO={
 him:{skin:'#d8a686',lip:'#a9605a',brow:'#241813',browW:10,jaw:1.04,head:1.2,hair:'#2a1d18',sh:1,arm:1},
 her:{skin:'#deb091',lip:'#a5453f',brow:'#3a261d',browW:6,jaw:.95,head:1.22,hair:'#38211a',sh:.84,arm:.8}};
function headTex(who){const P=WHO[who],her=who==='her',W=512,H=512,[c,g]=mk(W,H);g.fillStyle=P.skin;g.fillRect(0,0,W,H);
 const Y=y=>H-(y-1.555)/(1.835-1.555)*H; // metres to canvas
 const soft=(x,y,rx,ry,col,b=8)=>{g.save();g.filter=`blur(${b}px)`;g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();g.restore()};
 for(const s of [-1,1])soft(256+s*106,Y(1.63),46,85,'rgba(110,55,35,.24)',18);
 if(!her){soft(256,Y(1.592),92,34,'rgba(52,38,34,.34)',14);for(const s of [-1,1])soft(256+s*84,Y(1.625),26,46,'rgba(52,38,34,.26)',12)}
 for(const s of [-1,1]){soft(256+s*50,Y(1.665),24,15,her?'rgba(200,90,80,.34)':'rgba(190,95,75,.28)',9);soft(256+s*37,Y(1.701),27,16,her?'rgba(105,52,44,.4)':'rgba(110,60,42,.34)',7);
  const x=256+s*37,y=Y(1.695);g.fillStyle='#f1ebe3';g.beginPath();g.ellipse(x,y,21,her?12.5:12,0,0,7);g.fill();g.fillStyle='#4a2d1c';g.beginPath();g.arc(x,y,10,0,7);g.fill();g.fillStyle='#120b08';g.beginPath();g.arc(x,y,4.8,0,7);g.fill();g.fillStyle='#fff';g.fillRect(x-4,y-5,3,3);
  g.strokeStyle='#20130e';g.lineWidth=her?6:4;g.lineCap='round';g.beginPath();g.ellipse(x,y+1,22,13.5,0,Math.PI*1.05,Math.PI*1.95);g.stroke();if(her){g.lineWidth=4;g.beginPath();g.moveTo(x+s*21,y-4);g.lineTo(x+s*28,y-11);g.stroke()}
  g.strokeStyle=P.brow;g.lineWidth=P.browW;g.beginPath();g.moveTo(x-s*19,Y(her?1.7135:1.7125));g.quadraticCurveTo(x+s*5,Y(her?1.7235:1.7225),x+s*24,Y(her?1.7125:1.7135));g.stroke()}
 soft(256,Y(1.645),16,7,'rgba(90,40,28,.55)',5);
 // smile
 const smile=(w,top,mid,low,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(256-w,Y(top));g.quadraticCurveTo(256,Y(mid),256+w,Y(top));g.quadraticCurveTo(256,Y(low),256-w,Y(top));g.fill()};
 if(her){smile(48,1.633,1.622,1.593,P.lip);smile(38,1.629,1.6205,1.6035,'#f8f3ec')}else{smile(44,1.627,1.619,1.5955,P.lip);smile(35,1.624,1.6175,1.604,'#f6f0e8')}
 for(const s of [-1,1]){g.strokeStyle='rgba(120,60,45,.45)';g.lineWidth=3;g.beginPath();g.moveTo(256+s*(her?54:52),Y(1.642));g.quadraticCurveTo(256+s*(her?61:59),Y(1.632),256+s*(her?55:53),Y(1.622));g.stroke()}
 if(!her){g.fillStyle='#2b1c16';g.beginPath();g.moveTo(256,Y(1.6415));g.quadraticCurveTo(286,Y(1.643),302,Y(1.6285));g.quadraticCurveTo(280,Y(1.6295),256,Y(1.632));g.quadraticCurveTo(232,Y(1.6295),210,Y(1.6285));g.quadraticCurveTo(226,Y(1.643),256,Y(1.6415));g.fill()}
 g.fillStyle=P.hair;g.beginPath();g.moveTo(0,0);g.lineTo(W,0);g.lineTo(W,Y(1.6));g.lineTo(424,Y(1.62));g.lineTo(404,Y(1.69));g.lineTo(374,Y(1.705));g.lineTo(364,Y(1.75));if(her){g.quadraticCurveTo(320,Y(1.782),256,Y(1.795));g.quadraticCurveTo(192,Y(1.782),148,Y(1.75))}else g.quadraticCurveTo(256,Y(1.78),148,Y(1.75));g.lineTo(138,Y(1.705));g.lineTo(108,Y(1.69));g.lineTo(88,Y(1.62));g.lineTo(0,Y(1.6));g.fill();
 grain(g,W,H,3000,.06);return c}
const HEAD=[[1.555,0,.022,.034,.04],[1.575,0,.02,.054,.068],[1.605,0,.012,.067,.086],[1.64,0,.006,.074,.094],[1.675,0,.003,.079,.098],[1.71,0,0,.08,.099],[1.75,0,-.003,.079,.098],[1.785,0,-.006,.071,.089],[1.812,0,-.008,.052,.066],[1.835,0,-.008,.015,.02]];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
/** A lock of hair: a tube along a path, thinner at both ends. */
function lock(pts,r,n=26){const cv=new THREE.CatmullRomCurve3(pts),g=new THREE.TubeGeometry(cv,n,r,6,false),p=g.attributes.position;for(let i=0;i<=n;i++){const c=cv.getPointAt(i/n),k=Math.min(1,.45+i/n*4,.18+(1-i/n)*3.2);for(let j=0;j<=6;j++){const q=i*7+j;p.setXYZ(q,c.x+(p.getX(q)-c.x)*k,c.y+(p.getY(q)-c.y)*k,c.z+(p.getZ(q)-c.z)*k)}}g.computeVertexNormals();return g}
function shortCurls(add,head,m,m2,hat){ // loose dark curls, fuller on top, longer at the nape
 add(loft([[1.66,0,-.03,.079,.08],[1.72,0,-.022,.088,.096],[1.77,0,-.012,.09,.107],[1.808,0,-.008,.074,.092],[1.833,0,-.006,.04,.05],[1.838,0,-.006,.008,.01]],16),m,head);
 for(let i=0;i<150;i++){const a=rnd()*Math.PI*2,h=rnd(),y=1.62+h*.212,front=Math.cos(a),lim=front>.45?1.772:front>-.1?1.69:1.615;if(y<lim||hat&&y>1.735)continue;const e=Math.sqrt(Math.max(0,1-Math.pow((y-1.722)/.118,2))),R=.96+rnd()*.12,x=Math.sin(a)*.101*e*R,z=front*.113*e*R-.008,n=V(x,(y-1.73)*.8,z).normalize(),t=V(-n.z,rnd()-.6,n.x).normalize(),b=n.clone().cross(t),r=.011+rnd()*.009,P=[];
  for(let k=0;k<=9;k++){const w=k/9*Math.PI*2.5;P.push(V(x,y,z).addScaledVector(t,Math.cos(w)*r+(k/9-.5)*.018).addScaledVector(b,Math.sin(w)*r).addScaledVector(n,.006+k/9*.012))}add(lock(P,.0085,14),i%3?m:m2,head)}
 if(!hat)for(const [x,l] of [[-.045,.034],[-.018,.044],[.012,.036],[.04,.043],[.062,.03]]){const P=[];for(let k=0;k<=8;k++){const w=k/8;P.push(V(x+Math.sin(w*7)*.009,1.806-w*l-w*.012,.093+Math.sin(w*3)*.018))}add(lock(P,.0095,14),m2,head)}}
function longCurls(add,head,m,m2,hat){ // centre parting, curls down to the shoulders
 add(loft([[1.6,0,-.035,.074,.074],[1.68,0,-.026,.086,.09],[1.75,0,-.014,.0875,.1035],[1.8,0,-.01,.079,.095],[1.835,0,-.009,.05,.062],[1.846,0,-.009,.01,.012]],18),m,head);
 for(let L=0;L<2;L++)for(let i=0;i<21;i++){const f=(i+.5*L)/21,a=(.86+f*(2*Math.PI-1.72)),side=Math.sin(a),front=Math.cos(a),P=[],end=1.455+rnd()*.05+(front>.3?.015:0)-L*.012,ph=rnd()*6,turns=2.3+rnd()*.8,o=.004+L*.007;
  if(!hat)for(const th of [.12,.5,.95])P.push(V((side>0?.008:-.008)+side*(.088+o)*Math.sin(th),1.735+(.104+o*.7)*Math.cos(th),front*(.106+o)*Math.sin(th)-.008));
  for(let k=0;k<=13;k++){const w=k/13,y=1.735-w*(1.735-end),am=.004+.017*w,fl=1+.2*Math.sin(w*2.2)+.1*L*w;P.push(V(side*(.09+o)*fl+Math.cos(w*turns*6.28+ph)*am,y,front*(.104+o)*(front>0?1-.1*w:fl)-.008+Math.sin(w*turns*6.28+ph)*am))}
  add(lock(P,.0165-L*.002,36),(i+L)%3?m:m2,head)}}
function hairTex(col){const [c,g]=mk(128,128);g.fillStyle=col;g.fillRect(0,0,128,128);for(let i=0;i<260;i++){g.strokeStyle=rnd()<.5?'rgba(0,0,0,.35)':'rgba(190,140,100,.16)';g.beginPath();const x=rnd()*128;g.moveTo(x,0);g.lineTo(x+rnd()*14-7,128);g.stroke()}return c}
export function build(o,who='him'){seed=11;const G=new THREE.Group(),P=WHO[who],her=who==='her',skin=mat(P.skin),t=o.top,B=o.bottom;
 const add=(g,m,p=G)=>{const x=mesh(g,m);p.add(x);return x};
 // head
 const head=new THREE.Group();head.scale.setScalar(P.head);G.add(head);head.userData.head=1;
 {const m=mat(headTex(who));m.emissive=new THREE.Color('#fff');m.emissiveMap=m.map;m.emissiveIntensity=.17;G.userData.face=m;add(loft(HEAD.map(([y,x,z,a,b])=>{const k=y<1.65?P.jaw+(1-P.jaw)*Math.max(0,(y-1.6)/.05):1;return [y,x,z,a*(her?.97:1)*k,b]}),24),m,head)}
 const nose=new THREE.ConeGeometry(.0155,.05,5);nose.scale(1,1,1.15);if(her)nose.scale(.8,.95,.88);const nm=add(nose,skin,head);nm.position.set(0,1.672,.1);nm.rotation.x=-.24;
 for(const s of [-1,1]){const e=add(new THREE.SphereGeometry(.02,8,6),skin,head);e.scale.set(.42,1.25,.85);e.position.set(s*.081,1.675,-.008)}
 if(o.hat==='beanie'){const k=mat(cloth(o.hatColor,'knit'));add(loft([[1.725,0,0,.09,.11],[1.755,0,0,.092,.112],[1.757,0,0,.086,.105],[1.81,0,-.006,.079,.097],[1.85,0,-.012,.05,.062],[1.862,0,-.014,.012,.014]],18),k,head)}
 {const hm=mat(hairTex(P.hair)),h2=mat(hairTex(her?'#532e20':'#3a2920'));(her?longCurls:shortCurls)(add,head,hm,h2,!!o.hat)}
 if(!her){const m=new THREE.MeshPhongMaterial({color:'#5a463b',shininess:80}),gl=new THREE.MeshPhongMaterial({color:'#cfe0f2',transparent:true,opacity:.16,shininess:120,depthWrite:false}); // round metal glasses
  for(const s of [-1,1]){const R=new THREE.Group();R.position.set(s*.0345,1.693,.1035);R.rotation.y=s*.24;head.add(R);const t=add(new THREE.TorusGeometry(.0255,.0026,6,22),m,R);t.scale.y=.94;add(new THREE.CircleGeometry(.0245,18),gl,R);const a=add(new THREE.BoxGeometry(.0035,.004,.105),m,head);a.position.set(s*.0795,1.699,.045)}
  const b=add(new THREE.BoxGeometry(.02,.0035,.004),m,head);b.position.set(0,1.699,.1115);
  const mo=mat(hairTex('#2b1c16'));for(const s of [-1,1])add(lock([V(0,1.64,.098),V(s*.012,1.64,.0985),V(s*.025,1.6365,.092),V(s*.034,1.633,.083)],.0052,10),mo,head)}
 else{const e=mat('#d9c08a');for(const s of [-1,1]){const x=add(new THREE.SphereGeometry(.007,6,5),e,head);x.position.set(s*.083,1.65,.012)}}
 if(o.shades){const m=new THREE.MeshPhongMaterial({color:'#111',shininess:90});for(const s of [-1,1]){const l=add(new THREE.BoxGeometry(.05,.029,.01),m,head);l.position.set(s*.03,1.697,.101);l.rotation.y=s*.28;const a=add(new THREE.BoxGeometry(.004,.007,.1),m,head);a.position.set(s*.08,1.703,.045)}const b=add(new THREE.BoxGeometry(.02,.006,.008),m,head);b.position.set(0,1.703,.108)}
 {const n=her?.82:1;add(loft([[1.44,0,-.012,.064*n,.062*n],[1.5,0,-.01,.056*n,.058*n],[1.59,0,-.004,.053*n,.058*n]],12),skin)}
 // torso
 const f=t.puff||0,L=t.long||.9;let R=[[L,0,0,.172+f,.118+f],[1.0,0,0,.168+f,.112+f],[1.12,0,0,.172+f,.112+f],[1.25,0,.004,.19+f,.124+f],[1.35,0,.002,.198+f,.124+f],[1.42,0,-.004,.19+f*.8,.106+f*.7],[1.465,0,-.008,.145+f*.4,.082+f*.4],[1.495,0,-.01,.078+f*.3,.067+f*.3]];
 if(L<.8)R=[[L,0,0,.205+f,.15+f],[.8,0,0,.185+f,.13+f],...R.slice(1)];
 if(her)R=R.map(([y,x,z,a,b])=>{const w=y>=1.35?.85:y>=1.2?.87:y>=1.08?.79+(f>.03?.09:0):.97;return [y,x,z+(y>1.2&&y<1.4?.012:0),(a-f)*w+f,(b-f)*(y>=1.08&&y<1.2?.86:.96)+f]});
 if(t.kind==='puffer'){const Q=[];for(let i=0;i<R.length-1;i++){const a=R[i],b=R[i+1];Q.push(a.map((v,k)=>k>2?v-.007:v),a.map((v,k)=>k>2?(v+b[k])/2+.013:(v+b[k])/2))}Q.push(R[R.length-1]);R=Q}
 add(loft(R,22,.86),mat(torsoTex({...t,skin:P.skin})));
 // arms: shoulder and elbow are separate joints so he can relax and wave
 const sl=mat(cloth(t.color,t.fabric)),dark=mat(cloth(t.cuff||t.color,'knit')),arms={},elbows={},short=t.sleeve==='short',bare=t.sleeve==='none';
 const wrap=(r,e)=>r.map(([y,x,z,a,b])=>[y,x,z,a+e,b+e]);
 const quilt=r=>{const Q=[];r.forEach((a,i)=>{const b=r[i+1];Q.push(a.map((v,k)=>k>2?v-.004:v));if(b)Q.push(a.map((v,k)=>k>2?(v+b[k])/2+.013:(v+b[k])/2))});return Q};
 const sleeve=(r,e)=>{r=wrap(r,e);return loft(t.kind==='puffer'?quilt(r):r,12)};
 for(const s of [-1,1]){const A=new THREE.Group(),E=new THREE.Group();A.position.set(s*(her?.146:.172),1.413,-.004);A.scale.set(P.arm+(her&&f>.02?.1:0),her?.97:1,P.arm+(her&&f>.02?.1:0));E.position.set(0,-.285,0);A.add(E);G.add(A);arms[s]=A;elbows[s]=E;
  const up=[[-.315,0,0,.03,.032],[-.285,0,0,.041,.043],[-.14,0,0,.049,.054],[-.03,0,0,.053,.061],[.012,-s*.006,0,.046,.054],[.038,-s*.02,0,.026,.033]];
  const lo=[[-.285,0,0,.03,.032],[-.15,0,0,.038,.04],[-.04,0,0,.042,.044],[0,0,0,.041,.043],[.03,0,0,.03,.032]];
  if(bare){add(loft(up,12),skin,A);add(loft(lo,12),skin,E)}
  else if(short){add(loft(up,12),skin,A);add(loft(lo,12),skin,E);add(loft([[-.2,0,0,.061,.066],...wrap(up.slice(2),.009)],12),sl,A)}
  else{add(sleeve(up,.009+f*.7),sl,A);add(sleeve(lo,.009+f*.7),sl,E);add(loft([[-.31,0,0,.036+f*.4,.038+f*.4],[-.265,0,0,.041+f*.6,.043+f*.6]],12),dark,E)}
  const hm=o.gloves?mat(cloth(o.gloves,'knit')):skin;add(loft([[-.475,0,.014,.011,.017],[-.445,0,.012,.018,.032],[-.39,0,.006,.022,.04],[-.34,0,.002,.021,.035],[-.29,0,0,.025,.028]],10),hm,E);
  const th=add(new THREE.CapsuleGeometry(.011,.04,3,6),hm,E);th.position.set(-s*.012,-.375,.046);th.rotation.x=-.4;
  if(o.umbrella&&s===1){const u=mat(cloth('#1f2f45')),w=mat('#7a4d2a');const U=new THREE.Group();U.position.set(0,-.395,.012);E.add(U);G.userData.umb=U;add(loft([[-.6,0,0,.006,.006],[-.53,0,0,.012,.012],[-.12,0,0,.034,.034],[-.08,0,0,.014,.014]],8),u,U);add(new THREE.CylinderGeometry(.009,.009,.2,6),w,U).position.y=.02;const h=add(new THREE.TorusGeometry(.028,.009,6,10,Math.PI),w,U);h.position.set(0,.12,.028);h.rotation.y=Math.PI/2}}
 // hood, scarf
 if(t.hood){const h=mat(cloth(t.color,t.fabric)),g=new THREE.TorusGeometry(.1,.04,8,18);const m=add(g,h);m.rotation.x=Math.PI/2-.28;m.scale.set(1.02,.92,1);m.position.set(0,1.482,-.024);const b=add(new THREE.SphereGeometry(.105,12,8),h);b.scale.set(1,1.05,.55);b.position.set(0,1.42,-.115)}
 if(t.collar){const m=add(loft([[1.46,0,-.008,.1,.092],[1.545,0,-.012,.084,.086]],16),mat(cloth(t.color,t.fabric)));m.position.y=0}
 if(t.lining)add(loft([[1.49,0,-.01,.09,.086],[1.562,0,-.014,.078,.08]],16),mat(cloth(t.lining)));
 if(o.bag){const l=mat(cloth('#4a2a1c')),b=add(new THREE.BoxGeometry(.055,.13,.2),l);b.position.set(-.2-f,1.06,-.01);b.rotation.z=.06;add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.2-f,1.1,.08),V(-.19-f,1.3,.085),V(-.125,1.475,0),V(-.19-f,1.3,-.1),V(-.2-f,1.1,-.1)]),20,.007,5),l)}
 if(o.scarf&&o.big){const k=mat(cloth(o.scarf,'knit'));for(const [r,q,y,z] of [[.092,.044,1.5,.004],[.078,.04,1.545,.006]]){const m=add(new THREE.TorusGeometry(r,q,8,18),k);m.rotation.x=Math.PI/2-.16;m.position.set(0,y,z)}add(loft([[1.12,.085,.125+f,.055,.014],[1.3,.08,.135+f,.058,.017],[1.49,.05,.09,.05,.03]],12),k)}
 else if(o.scarf){const k=mat(cloth(o.scarf,'knit'));const m=add(new THREE.TorusGeometry(.082,.036,8,16),k);m.rotation.x=Math.PI/2-.12;m.position.set(0,1.52,.002);const e=add(loft([[1.2,.05,.158+f,.036,.013],[1.5,.03,.105,.036,.02]],10),k)}
 // everything above the hips moves as one, so his weight can sit on one leg
 head.children.forEach(c=>c.position.y-=1.56);head.position.y=1.56;
 const parts=[...G.children],up=new THREE.Group(),inn=new THREE.Group();up.position.y=.95;inn.position.y=-.95;up.add(inn);parts.forEach(p=>inn.add(p));G.add(up);
 Object.assign(G.userData,{head,arms,elbows,up});
 const stance=(s,r)=>r.map(([y,x,z,a,b])=>{const k=1-Math.min(1,y/.86);return s<0?[y,x-.045*k,z+.045*k+.03*Math.sin(Math.PI*Math.min(1,y/.9)),a,b]:[y,x-.012*k,z,a,b]});
 // legs
 const pm=mat(cloth(B.color,B.fabric)),sho=B.short;
 add(loft([[.845,0,0,.12,.09],[.89,0,0,.163,.109],[1.0,0,0,.16,.103]],18,.9),pm);
 if(B.skirt)add(loft([[B.skirt,-.012,.012,.225,.17],[.62,-.006,.008,.205,.15],[.78,0,.002,.185,.13],[.93,0,0,.17,.12],[1.02,0,.002,.158,.112],[1.09,0,.002,.143,.104]],24),pm);
 for(const s of [-1,1]){const w=B.wide||0;
  if(sho||B.skirt)add(loft([[.08,s*.105,-.012,.034,.038],[.3,s*.102,-.02,.05,.055],[.44,s*.098,-.008,.047,.052],[.55,s*.095,0,.057,.062],[.8,s*.085,0,.075,.08]].map(q=>stance(s,[q])[0]),12),skin);
  const lg=sho?[[.5,s*.098,.002,.083,.09],[.66,s*.092,.002,.086,.095],[.86,s*.08,0,.088,.104]]:[[.055,s*.112,-.006,.062+w,.073+w],[.1,s*.112,-.008,.057+w,.068+w],[.3,s*.107,-.012,.061+w*.7,.07+w*.7],[.48,s*.1,0,.066+w*.4,.072+w*.4],[.66,s*.092,.002,.077,.087],[.86,s*.08,0,.088,.104]];
  if(!B.skirt)add(loft(stance(s,lg),14),pm);
  const S=o.sandal?skin:mat(cloth(o.shoe)),so=mat(o.sole||'#d9d3c6');const foot=new THREE.Group();foot.rotation.y=s<0?-.42:.12;foot.position.set(s<0?-.157:.103,0,s<0?.045:0);G.add(foot);
  add(loft([[0,0,.052,.05,.137],[.024,0,.052,.051,.138]],16),so,foot);add(loft([[.022,0,.05,.048,.133],[.05,0,.044,.046,.122],[.078,0,.014,.043,.082],[.12,0,-.01,.041,.052]],16),S,foot);
  if(o.boots)add(loft([[.05,0,-.004,.052,.075],[.3,0,-.012,.068,.078],[.33,0,-.012,.07,.08]],14),S,foot);
  else if(o.sandal){const st=mat(cloth(o.shoe));for(const [y,z,w] of [[.05,.12,.1],[.082,.045,.094]]){const q=add(new THREE.BoxGeometry(w,.012,.022),st,foot);q.position.set(0,y,z);q.rotation.x=.4}}
  else if(o.heel){const q=add(new THREE.BoxGeometry(.05,.05,.05),so,foot);q.position.set(0,.025,-.055)}
  else{const lc=mat('#efe9dc');for(let i=0;i<3;i++){const l=add(new THREE.BoxGeometry(.05,.005,.008),lc,foot);l.position.set(0,.076-i*.009,.082+i*.021);l.rotation.x=.4}}
  if(sho)add(loft(stance(s,[[.1,s*.107,-.012,.04,.045],[.17,s*.106,-.016,.042,.047]]),12),mat('#eee9df'))}
 return G}
export {THREE,mk};
