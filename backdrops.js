import {mk,grain} from './character.js';
function spread(c,a,b){const w=c.width,h=c.height,[o,g]=mk(w*2,h);g.drawImage(c,0,0);g.save();g.translate(w*2,0);g.scale(-1,1);g.drawImage(c,0,0);g.restore();
 const [z,q]=mk(w*2,h);for(const [bl,p,e] of [[w/170,a,a+(b-a)*.55],[w/85,a+(b-a)*.3,b]]){q.globalCompositeOperation='source-over';q.clearRect(0,0,w*2,h);q.filter=`blur(${bl}px)`;q.drawImage(o,0,0);q.filter='none';if(e===b){q.fillStyle='rgba(8,13,20,.16)';q.fillRect(0,0,w*2,h)}
  const m=q.createLinearGradient(p*w*2,0,e*w*2,0);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(1,'#000');q.globalCompositeOperation='destination-in';q.fillStyle=m;q.fillRect(0,0,w*2,h);g.drawImage(z,0,0)}return o}
const SK={clear:['#5f94b8','#d9cfae'],cloud:['#8494a0','#c9c4b6'],rain:['#4c5a68','#8a9298'],night:['#0d1726','#33435a']};
function sky(g,w,h,m){const q=g.createLinearGradient(0,0,0,h*.75);q.addColorStop(0,SK[m][0]);q.addColorStop(1,SK[m][1]);g.fillStyle=q;g.fillRect(0,0,w,h);
 g.save();g.filter='blur(14px)';if(m!=='night')for(let i=0;i<(m==='clear'?5:16);i++){g.fillStyle=m==='rain'?'rgba(50,58,68,.5)':'rgba(255,250,238,.45)';g.beginPath();g.ellipse((i*173)%w,40+(i*61)%190,90+(i*37)%80,17+(i*13)%18,0,0,7);g.fill()}g.restore();
 if(m==='night'){for(let i=0;i<70;i++){g.fillStyle=`rgba(255,255,240,${.3+(i%5)*.12})`;g.fillRect((i*197)%w,(i*83)%260,2,2)}}}
const win=(g,x,y,w,h,n)=>{g.fillStyle='#e6dfd0';g.fillRect(x-3,y-3,w+6,h+6);g.fillStyle=n&&(x*7+y*3)%5<2?'#ffce73':'#2c3a44';g.fillRect(x,y,w,h);g.fillStyle='#e6dfd0';g.fillRect(x+w/2-1,y,2,h)};
const D={
Espinho(g,w,h,n){ // Atlantic beach and striped beach tents
 g.fillStyle=n?'#14283a':'#3e7183';g.fillRect(0,400,w,130);for(let i=0;i<46;i++){g.fillStyle=`rgba(240,245,240,${.12+(i%4)*.09})`;g.fillRect((i*149)%w,408+(i*29)%112,50+(i*17)%90,3)}
 g.fillStyle=n?'#e8e8dd88':'#f3efe4';g.fillRect(0,522,w,9);g.fillStyle=n?'#4b4438':'#c3a677';g.fillRect(0,531,w,h);
 [['#b8432f',40],['#2f6184',205],['#c98a2b',620],['#3f7552',785],['#b8432f',925]].forEach(([c,x])=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#efe6d2':c;g.beginPath();g.moveTo(x+60,415);g.lineTo(x+i*15,478);g.lineTo(x+(i+1)*15,478);g.fill();g.fillRect(x+i*15,478,15.5,140)}g.fillStyle='rgba(0,0,0,.42)';g.fillRect(x+42,500,38,118)})},
Aveiro(g,w,h,n){ // striped houses, canal and a moliceiro boat
 const C=['#a93c32','#2d5f86','#d09a2f','#3d7a58','#8b4a6b','#2d5f86','#a93c32'];
 C.forEach((c,i)=>{const x=i*150-15,y=235+(i%3)*24;g.fillStyle='#efe8d8';g.fillRect(x,y,146,290);for(let s=0;s<146;s+=24){g.fillStyle=c;g.fillRect(x+s,y,12,290)}g.fillStyle='#7a4132';g.beginPath();g.moveTo(x-6,y+2);g.lineTo(x+73,y-62);g.lineTo(x+152,y+2);g.fill();g.fillStyle='#efe8d8';g.beginPath();g.moveTo(x+14,y);g.lineTo(x+73,y-46);g.lineTo(x+132,y);g.fill();win(g,x+24,y+42,30,46,n);win(g,x+92,y+42,30,46,n);win(g,x+24,y+140,30,46,n);g.fillStyle=c;g.fillRect(x+86,y+146,40,100)});
 g.fillStyle='#8d8371';g.fillRect(0,500,w,22);g.fillStyle=n?'#101e29':'#3b5a58';g.fillRect(0,522,w,h);for(let i=0;i<34;i++){g.fillStyle='rgba(225,230,205,.16)';g.fillRect((i*137)%w,530+(i*23)%130,70,3)}
 const boat=(x,s)=>{g.save();g.translate(x,590);g.scale(s,1);g.fillStyle='#20262b';g.beginPath();g.moveTo(-190,-66);g.quadraticCurveTo(-150,22,-70,24);g.lineTo(110,24);g.quadraticCurveTo(170,20,200,-46);g.quadraticCurveTo(150,-10,90,-10);g.lineTo(-80,-10);g.quadraticCurveTo(-145,-14,-190,-66);g.fill();g.strokeStyle='#e0ad38';g.lineWidth=7;g.beginPath();g.moveTo(-160,-32);g.quadraticCurveTo(-130,2,-70,3);g.lineTo(110,3);g.stroke();g.strokeStyle='#bb3d2e';g.lineWidth=5;g.beginPath();g.moveTo(-142,-6);g.quadraticCurveTo(-110,12,-70,12);g.lineTo(120,12);g.stroke();g.restore()};boat(215,1);boat(850,-1)},
Porto(g,w,h,n){ // riverside houses and the iron arch bridge
 g.fillStyle=n?'#1b2430':'#6f7a72';g.beginPath();g.moveTo(0,330);g.quadraticCurveTo(260,215,520,330);g.quadraticCurveTo(800,235,w,300);g.lineTo(w,h);g.lineTo(0,h);g.fill();
 const C=['#b9643c','#d2a44b','#8f3d33','#cfc0a0','#4d7385','#b9643c','#d8b98a','#7c8c6b','#a94a37','#d2a44b','#cfc0a0','#4d7385'];
 C.forEach((c,i)=>{const x=i*88-14,t=310+(i*47)%72;g.fillStyle=c;g.fillRect(x,t,86,260);g.fillStyle='#8a4632';g.fillRect(x-3,t-13,92,15);for(let r=0;r<3;r++){win(g,x+14,t+20+r*60,20,34,n);win(g,x+52,t+20+r*60,20,34,n)}});
 g.strokeStyle='#39434b';g.lineWidth=13;g.beginPath();g.moveTo(-10,176);g.lineTo(w,176);g.stroke();g.lineWidth=9;for(const o of [0,26]){g.beginPath();g.moveTo(30-o,520);g.quadraticCurveTo(512,-140-o*1.2+o*2.3,994+o,520);g.stroke()}g.lineWidth=4;for(let x=70;x<w-40;x+=48){const u=(x-30)/964,y=520*(1-u)*(1-u)-280*u*(1-u)+520*u*u;if(y>176){g.beginPath();g.moveTo(x,176);g.lineTo(x,y);g.stroke()}}
 g.fillStyle='#777065';g.fillRect(0,540,w,20);g.fillStyle=n?'#0f1b27':'#42575c';g.fillRect(0,560,w,h);for(let i=0;i<34;i++){g.fillStyle='rgba(230,220,190,.17)';g.fillRect((i*137)%w,568+(i*23)%100,64,3)}}};
export function backdrop(city,m){const [c,g]=mk(1024,768);sky(g,1024,768,m);D[city](g,1024,768,m==='night');
 if(m==='night'||m==='rain'){g.fillStyle=m==='night'?'rgba(10,18,38,.5)':'rgba(45,58,72,.32)';g.fillRect(0,0,1024,768)}
 const [o,q]=mk(1024,768);q.filter='blur(2.5px)';q.drawImage(c,0,0);q.filter='none';grain(q,1024,768,9000,.07);return spread(o,.35,.47)}
export function floor(city,m){const [c,g]=mk(512,512);g.fillStyle={Espinho:'#a98f68',Aveiro:'#8f8b80',Porto:'#7d7a75'}[city];g.fillRect(0,0,512,512);
 if(city==='Espinho'){for(let y=0;y<512;y+=64){g.fillStyle=`rgba(60,40,20,${.1+(y%3)*.06})`;g.fillRect(0,y,512,62);g.fillStyle='rgba(30,20,10,.6)';g.fillRect(0,y+60,512,4)}}
 else if(city==='Aveiro'){for(let r=0;r<16;r++)for(let i=0;i<16;i++){g.fillStyle=(i+r)%8===0||(i-r+16)%8===0?'rgba(35,38,42,.75)':'rgba(255,250,235,.16)';g.fillRect(i*32+1,r*32+1,30,30)}}
 else for(let r=0;r<16;r++)for(let i=-1;i<9;i++){g.fillStyle=`rgba(${(i*r)%3?20:230},${(i*r)%3?20:225},${(i*r)%3?25:215},.17)`;g.fillRect(i*64+(r%2)*32+2,r*32+2,60,28)}
 grain(g,512,512,9000,.12);if(m==='night'||m==='rain'){g.fillStyle=m==='night'?'rgba(8,14,32,.55)':'rgba(30,42,55,.38)';g.fillRect(0,0,512,512)}return spread(c,.3,.44)}
