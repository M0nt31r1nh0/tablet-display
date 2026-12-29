// Temporary test link. On the Wi-Fi address: offers the APK and takes reports from the app's test build.
// On 127.0.0.1 only: accepts commands ("shot", "tap 500 300", "log" ...) and returns the app's answer.
import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const [ip,token]=process.argv.slice(2),apk=path.join(path.dirname(fileURLToPath(import.meta.url)),'../android/display-test.apk');
let n=0,wait=null,seen=0;const queue=[],open=new Map();
const flush=()=>{if(wait&&queue.length){const r=wait;wait=null;r.end(queue.shift())}};
const body=(q,max)=>new Promise((ok,no)=>{const b=[];let s=0;q.on('data',d=>{s+=d.length;if(s>max){q.destroy();no(Error('too large'))}else b.push(d)});q.on('end',()=>ok(Buffer.concat(b)));q.on('error',no)});
http.createServer(async(q,r)=>{try{
 if(q.method==='GET'&&q.url==='/'){console.log('page opened by',q.socket.remoteAddress);r.setHeader('content-type','text/html; charset=utf-8');return r.end('<meta name=viewport content="width=device-width"><body style="font:26px sans-serif;background:#151a21;color:#fff;padding:40px"><h1>Tablet display</h1><p><a href="/display.apk" style="display:inline-block;background:#f0932b;color:#1a1003;padding:22px 34px;text-decoration:none">Download the app</a><p>Then open the finished download and tap Install.')}
 if(q.method==='GET'&&q.url==='/display.apk'){console.log('app downloaded by',q.socket.remoteAddress);r.setHeader('content-type','application/vnd.android.package-archive');r.setHeader('content-disposition','attachment; filename="display.apk"');r.setHeader('content-length',fs.statSync(apk).size);return fs.createReadStream(apk).pipe(r)}
 if(q.url===`/t/${token}/next`){if(Date.now()-seen>60000)console.log('TABLET CONNECTED',q.socket.remoteAddress);seen=Date.now();if(wait)wait.end();wait=r;r.on('close',()=>{if(wait===r)wait=null});setTimeout(()=>{if(wait===r){wait=null;r.end()}},20000);return flush()}
 const m=q.url.match(new RegExp(`^/t/${token}/r/(\\d+)$`));if(m&&q.method==='POST'){const b=await body(q,8e6);open.get(+m[1])?.(b,q.headers['content-type']);open.delete(+m[1]);return r.end()}
 r.statusCode=404;r.end()}catch(e){r.statusCode=400;r.end()}}).listen(8125,ip,()=>console.log(`ready http://${ip}:8125`));
http.createServer(async(q,r)=>{if(q.method!=='POST'||q.headers.origin){r.statusCode=403;return r.end()}const c=(await body(q,1e4)).toString().trim();const id=++n;const t=setTimeout(()=>{open.delete(id);r.statusCode=504;r.end(`no answer (tablet last seen ${seen?Math.round((Date.now()-seen)/1000)+' s ago':'never'})\n`)},25000);
 open.set(id,(b,ty)=>{clearTimeout(t);r.setHeader('content-type',ty||'text/plain');r.end(b)});queue.push(id+' '+c);flush()}).listen(8126,'127.0.0.1');
