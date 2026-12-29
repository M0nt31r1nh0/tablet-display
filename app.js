import {THREE,tex,mk,grain} from './character.js';import {pair} from './people.js';import {backdrop,floor} from './backdrops.js';import {OUT} from './outfits.js';
const $=s=>document.querySelector(s);
const CITIES=[['Espinho',41.0076,-8.641],['Aveiro',40.6443,-8.6455],['Porto',41.1496,-8.611]];
// ---------- outfits, chosen from the "feels like" temperature while you are out ----------
function pick(feels,rain){if(rain>=50)return feels>=12?'rainwarm':'raincold';return feels>=26?'hot':feels>=20?'warm':feels>=16?'mild':feels>=11?'cool':feels>=5?'cold':'freezing'}
const SIM={Hot:{t:31,f:32,c:0,r:0},Warm:{t:23,f:22,c:1,r:0},Mild:{t:18,f:17,c:2,r:10},Cool:{t:14,f:13,c:3,r:20},Cold:{t:9,f:7,c:3,r:15},Freezing:{t:2,f:-1,c:0,r:0},'Mild rain':{t:16,f:15,c:61,r:85},'Cold rain':{t:8,f:5,c:65,r:95}};
const desc=c=>c===0?'Clear':c<=2?'Partly cloudy':c===3?'Cloudy':c<=48?'Fog':c<=57?'Drizzle':c<=67?'Rain':c<=77?'Snow':c<=82?'Showers':'Thunderstorm';
let sim=null,live=null,fail=false,ci=0;
async function load(){try{const q=i=>CITIES.map(c=>c[i]).join();
 const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${q(1)}&longitude=${q(2)}&current=temperature_2m,weather_code,is_day&hourly=apparent_temperature,precipitation_probability,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=Europe%2FLisbon&forecast_days=2`);
 if(!r.ok)throw 0;live=await r.json();fail=false}catch(e){fail=true}show()}
function now(){if(sim){const s=SIM[sim];return{t:s.t,hi:s.t+2,lo:s.t-5,f:s.f,r:s.r,c:s.c,day:1,when:'today'}}
 if(!live)return null;const d=live[ci],h=+d.current.time.slice(11,13),tm=h>=20,a=tm?32:Math.max(8,h),b=tm?44:21,F=d.hourly.apparent_temperature.slice(a,b),P=d.hourly.precipitation_probability.slice(a,b);
 return{t:d.current.temperature_2m,hi:d.daily.temperature_2m_max[+tm],lo:d.daily.temperature_2m_min[+tm],f:F.reduce((x,y)=>x+y)/F.length,r:Math.max(...P),c:d.current.weather_code,day:d.current.is_day,when:tm?'tomorrow':'today'}}
// ---------- scene ----------
const W=1024,H=600,ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(1);ren.setSize(W,H);$('#tab').prepend(ren.domElement);
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1536/H,.1,30);cam.setViewOffset(1536,H,512,0,W,H);cam.position.set(0,1.2,5.1);cam.lookAt(0,.93,0);
const hemi=new THREE.HemisphereLight('#dfe6ee','#6a5a48',1.7),sun=new THREE.DirectionalLight('#ffe6c4',2.1),rim=new THREE.DirectionalLight('#8fb4d8',.9);sun.position.set(-2.2,3,3.5);rim.position.set(3,2,-2);sc.add(hemi,sun,rim);
const back=new THREE.Mesh(new THREE.PlaneGeometry(9.8,3.68),new THREE.MeshBasicMaterial());back.position.set(2.45,1.2,-2.3);const fl=new THREE.Mesh(new THREE.PlaneGeometry(9.8,4.9),new THREE.MeshBasicMaterial());fl.rotation.x=-Math.PI/2;fl.position.set(2.45,0,.15);sc.add(back,fl);
{const [c,g]=mk(128,128),q=g.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,'rgba(0,0,0,.72)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,128,128);for(const x of [-.262,.27]){const s=new THREE.Mesh(new THREE.PlaneGeometry(.8,.6),new THREE.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false}));s.rotation.x=-Math.PI/2;s.position.set(x,.004,.03);sc.add(s)}}
const drops=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:'#cfdbe6',transparent:true,opacity:.42})),dp=new Float32Array(170*6);for(let i=0;i<170;i++){const x=Math.random()*3-1.5,y=Math.random()*2.8,z=Math.random()*3-1.8;dp.set([x,y,z,x-.012,y+.11,z],i*6)}drops.geometry.setAttribute('position',new THREE.BufferAttribute(dp,3));sc.add(drops);
let lum=[1.8,2],woke=performance.now();const still=matchMedia('(prefers-reduced-motion: reduce)').matches;let man=null,wk='',mk2='',spin=0;const cache={};
function show(){const w=now(),[name]=CITIES[ci];$('#city').textContent=name;document.querySelectorAll('#dots i').forEach((e,i)=>e.className=i===ci?'on':'');
 if(!w){$('#cond').textContent=fail?'No weather connection':'Loading weather';$('#temp').textContent='';return}
 $('#cond').textContent=desc(w.c)+(fail&&!sim?' (last update)':'');$('#temp').textContent=Math.round(w.t)+'°';$('#hilo').textContent=`${Math.round(w.hi)}° high, ${Math.round(w.lo)}° low`;
 const k=pick(w.f,w.r);$('#fit b').textContent=OUT[k].name;$('#fit span').textContent=`Feels like ${Math.round(w.f)}° ${w.when}, ${w.r}% chance of rain`;
 if(k!==wk){if(man)sc.remove(man);man=cache[k]||(cache[k]=pair(k));sc.add(man);wk=k}
 const wet=w.c>=51,m=!w.day?'night':wet?'rain':w.c>=3?'cloud':'clear';drops.visible=wet;
 if(name+m!==mk2){for(const [o,f] of [[back,backdrop],[fl,floor]]){o.material.map?.dispose();o.material.map=tex(f(name,m));o.material.needsUpdate=true}mk2=name+m;
  lum=[m==='night'?1.7:1.95,m==='night'?1.7:m==='clear'?2.4:1.6];sun.color.set(m==='night'?'#ffd09a':m==='clear'?'#ffe6c4':'#e8eef2')}}
let busy=0;function go(d){if(busy)return;busy=1;$('#dip').style.opacity=1;setTimeout(()=>{ci=(ci+d+3)%3;show();spin=1;$('#dip').style.opacity=0;busy=0},190)}
$('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1);
let sx=null;$('#stage').onpointerdown=e=>{sx=e.clientX};addEventListener('pointerup',e=>{if(sx!==null){const d=e.clientX-sx;if(Math.abs(d)>50)go(d<0?1:-1)}sx=null});
let asleep=false,lt=0;function frame(ms){requestAnimationFrame(frame);if(asleep||ms-lt<33)return;const dt=Math.min(.1,(ms-lt)/1000);lt=ms;const t=ms/1000;
 const w=still?99:(ms-woke)/1000,ramp=(a,b)=>{const x=Math.max(0,Math.min(1,(w-a)/(b-a)));return x*x*(3-2*x)};
 // walking in: lights come up, he turns to face you and waves
 const L=ramp(.15,1.3);hemi.intensity=lum[0]*(.1+.9*L);sun.intensity=lum[1]*L;rim.intensity=.9+(1-L)*2.2;back.material.color.setScalar(.1+.9*L);fl.material.color.setScalar(.1+.9*L);
 if(man){spin=Math.max(0,spin-dt/1.5);man.userData.pose({x:w>4.1?Math.sin((w-4.1)*.62):0,wave:ramp(1.05,1.5)*(1-ramp(3.3,3.9)),turn:1-Math.pow(1-ramp(.35,1.35),2),spin,light:L,w})}
 if(drops.visible){for(let i=0;i<170;i++){let y=dp[i*6+1]-dt*4.6;if(y<0)y+=2.8;dp[i*6+1]=y;dp[i*6+4]=y+.11}drops.geometry.attributes.position.needsUpdate=true}
 ren.render(sc,cam)}requestAnimationFrame(frame);
// ---------- reminders ----------
const DAY=864e5,sod=d=>{d=new Date(d);d.setHours(0,0,0,0);return d};
export function parse(s){let t=' '+s.trim()+' ',day=null,h=null,m=0;const eat=(re,f)=>{const x=t.match(re);if(x){f(x);t=t.replace(x[0],' ')}return !!x},plus=n=>{day=sod(Date.now());day.setDate(day.getDate()+n)};
 eat(/\s(?:depois de amanh[ãa]|day after tomorrow)(?=\s)/i,()=>plus(2))||eat(/\s(?:tomorrow|amanh[ãa])(?=\s)/i,()=>plus(1))||eat(/\s(?:today|hoje)(?=\s)/i,()=>plus(0))||
 [['sunday','domingo'],['monday','segunda(?:-feira)?'],['tuesday','ter[çc]a(?:-feira)?'],['wednesday','quarta(?:-feira)?'],['thursday','quinta(?:-feira)?'],['friday','sexta(?:-feira)?'],['saturday','s[áa]bado']].some((d,i)=>eat(new RegExp(`\\s(?:on |na |no )?(?:${d.join('|')})(?=\\s)`,'i'),()=>plus((i-new Date().getDay()+7)%7||7)));
 const hr=x=>{const v=+x[1];if(v<24&&+(x[2]||0)<60){h=v;m=+(x[2]||0);return 1}};
 eat(/\s(?:at |[àa]s )?(1[0-2]|[1-9])(?::([0-5]\d))?\s?([ap])m(?=\s)/i,x=>{h=+x[1]%12+(x[3].toLowerCase()==='p'?12:0);m=+(x[2]||0)})||eat(/\s(?:at |[àa]s )?([01]?\d|2[0-3])[:h]([0-5]\d)?(?=\s)/i,hr)||eat(/\s(?:at|[àa]s) ([01]?\d|2[0-3])(?=\s)/i,hr);
 let due=null,timed=h!==null;if(day||timed){const d=day?new Date(day):sod(Date.now());if(timed)d.setHours(h,m);if(!day&&d<Date.now())d.setDate(d.getDate()+1);due=+d}
 t=t.replace(/\s+/g,' ').trim();t=t?t[0].toUpperCase()+t.slice(1):s.trim();return{text:t,due,timed}}
const at=(n,h,m)=>{const d=sod(Date.now());d.setDate(d.getDate()+n);d.setHours(h,m);return +d};
let R;try{R=JSON.parse(localStorage.rem)}catch(e){}
R=R||[{id:1,text:'Example: take the bins out',due:at(-1,20,0),timed:true},{id:2,text:'Example: water the plants',due:at(0,18,30),timed:true},{id:3,text:'Example: call the dentist',due:at(1,10,0),timed:true,src:'phone'},{id:4,text:'Example: buy coffee',due:null}];
const isLate=r=>r.due&&!r.done&&(r.timed?r.due<Date.now():r.due<+sod(Date.now()));
function when(r){let s='';if(r.due){const n=Math.round((sod(r.due)-sod(Date.now()))/DAY),d=new Date(r.due);s=(n===0?'Today':n===1?'Tomorrow':n===-1?'Yesterday':d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'}))+(r.timed?' at '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'');if(isLate(r))s='Overdue: '+s.toLowerCase()}if(r.src)s+=(s?', ':'')+'sent from your phone';return s[0]?s[0].toUpperCase()+s.slice(1):''}
let stamped=null;const settle=()=>{$('#list').classList.remove('set');clearTimeout(settle.t);settle.t=setTimeout(()=>$('#list').classList.add('set'),2600)};settle();
function draw(){localStorage.rem=JSON.stringify(R);const L=$('#list');L.textContent='';const rank=r=>r.done&&r!==stamped?1:0;R.sort((a,b)=>rank(a)-rank(b)||(a.due||9e15)-(b.due||9e15));
 const left=R.filter(r=>!r.done).length;$('#left').textContent=left?left+' to go':'All clear';
 if(!R.length){const e=document.createElement('li');e.className='empty';e.textContent='No missions right now';L.append(e)}
 R.forEach((r,n)=>{const li=document.createElement('li');li.style.setProperty('--i',n);li.className=(r.done?'done ':'')+(isLate(r)?'late ':'')+(r===stamped?'hit':'');
  const c=document.createElement('button');c.className='ck';c.append(document.createElement('i'));c.setAttribute('aria-label',(r.done?'Reopen ':'Complete ')+r.text);
  c.onclick=()=>{r.done=!r.done;stamped=r.done?r:null;draw();if(r.done)setTimeout(()=>{if(stamped===r){stamped=null;draw()}},1700)};
  const t=document.createElement('div');t.className='tx';const p=document.createElement('span');p.textContent=r.text;t.append(p);const s=when(r);if(s){const x=document.createElement('small');x.textContent=s;t.append(x)}
  li.append(c,t);if(r.done){const m=document.createElement('b');m.className='stamp';m.textContent='Completed';const x=document.createElement('button');x.className='rm';x.textContent='×';x.setAttribute('aria-label','Delete '+r.text);x.onclick=()=>{R=R.filter(q=>q!==r);draw()};li.append(m,x)}L.append(li)})}
const addR=(s,src)=>{if(s.trim()){R.push({id:Date.now(),...parse(s),src});draw()}};
$('#add').onclick=()=>{const on=$('#comp').classList.toggle('on');$('#add').classList.toggle('on',on);$('#add').setAttribute('aria-label',on?'Cancel':'Add reminder');if(on)$('#inp').focus()};
$('#comp').onsubmit=e=>{e.preventDefault();addR($('#inp').value);$('#inp').value='';$('#add').click()};
$('#msg').onsubmit=e=>{e.preventDefault();const i=$('#msg input');addR(i.value,'phone');i.value='';wake(true)};
function clock(){const d=new Date();$('#clock').textContent=d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});$('#date').textContent=d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}
function wake(on){if(on&&asleep){woke=performance.now();settle();$('#tab').classList.remove('in');void $('#tab').offsetWidth;$('#tab').classList.add('in')}if(!on)setTimeout(()=>{if($('#sleep').classList.contains('on'))asleep=true},650);else asleep=false;$('#sleep').classList.toggle('on',!on);$('#away').textContent=on?'Walk away':'Walk back in'}
$('#away').onclick=()=>wake($('#sleep').classList.contains('on'));$('#sleep').onclick=()=>wake(true);{const [c,g]=mk(160,160);grain(g,160,160,5200,.13);$('#tab').style.setProperty('--grain',`url(${c.toDataURL()})`)}
for(const k of ['Live',...Object.keys(SIM)]){const b=document.createElement('button');b.textContent=k;b.className=k==='Live'?'on':'';b.onclick=()=>{sim=k==='Live'?null:k;document.querySelectorAll('#sims button').forEach(x=>x.className=x===b?'on':'');spin=1;show()};$('#sims').append(b)}
clock();setInterval(clock,1000);setInterval(draw,60000);setInterval(load,18e5);draw();show();load();
window.__parse=parse;
