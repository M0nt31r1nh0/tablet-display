import {THREE,build} from './character.js';import {OUT} from './outfits.js';
// ---- Real heights in metres. Change these two numbers to resize them. ----
export const HEIGHT={him:1.80,her:1.62};
const CROWN={him:1.89,her:1.896},AT={him:-.262,her:.275};
/** Both of them, dressed for the weather. pose() is shared by the preview and the tablet's frames, so they always match. */
export function pair(k){const g=new THREE.Group(),all=['him','her'].map(who=>{const m=build(OUT[k][who],who),h=new THREE.Group();h.scale.setScalar(HEIGHT[who]/CROWN[who]);h.position.x=AT[who];h.add(m);g.add(h);return {m,u:m.userData,q:who==='him'?1:-1}});
 // x: idle sway -1..1, wave 0..1, turn 0 (back to us) .. 1 (facing us), spin 0..1, light 0..1, w: seconds since waking
 g.userData.pose=({x=0,wave=0,turn=1,spin=0,light=1,w=0})=>{for(const {m,u,q} of all){const b=Math.sin(x*4),a=-q,e=spin*spin*(3-2*spin),yaw=.27*x*(q>0?1:.8)+.1*q*turn;
  m.rotation.y=yaw+q*e*Math.PI*2-q*(1-turn)*2.7;m.scale.y=1+.0025*b;u.face.emissiveIntensity=.17*light;
  u.up.rotation.set(.006*b,.05*x*q,-.028+.006*x);u.head.rotation.y=.09*x-(e?0:yaw*.4*turn);u.head.rotation.z=(.03+.05*wave)*q;
  for(const s of [-1,1]){const k=s===a?wave:0,r=1-k,f=s<0;u.arms[s].rotation.set((f?.1:-.04)*r+.012*b,0,s*((f?.17:.13)+.01*b)*r+s*1.12*k+(s>0&&u.umb?.12:0));u.elbows[s].rotation.set((f?-.42:-.24)*r-.12*k,0,-s*.1*r+s*(1.72+.3*Math.sin(w*9+(q<0?1:0)))*k)}
  if(u.umb)u.umb.rotation.set(.28,0,-.08)}};return g}
export {OUT};
