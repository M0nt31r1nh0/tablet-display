// Local-only helper: receives rendered frames from bake.html and writes them into the app's assets.
import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'../android/assets');
http.createServer((q,r)=>{r.setHeader('Access-Control-Allow-Origin','http://localhost:8123');r.setHeader('Access-Control-Allow-Headers','content-type');
 const n=q.url.slice(1);if(q.method!=='POST'||q.headers.origin!=='http://localhost:8123'||!/^(o\/[a-z]+|bg|ui)\/[A-Za-z0-9_]+\.(webp|jpg|png|txt)$/.test(n)){r.statusCode=q.method==='OPTIONS'?204:400;return r.end()}
 const b=[];q.on('data',d=>b.push(d));q.on('end',()=>{const f=path.join(root,n);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,Buffer.concat(b));r.end('ok')})}).listen(8124,'127.0.0.1');
