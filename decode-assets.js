const fs=require('fs'),path=require('path');
function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(p.endsWith('.b64')){const rel=path.relative('assets-b64',p).slice(0,-4);fs.mkdirSync(path.dirname(rel),{recursive:true});fs.writeFileSync(rel,Buffer.from(fs.readFileSync(p,'utf8').trim(),'base64'));console.log('decoded',rel);}}}
walk('assets-b64');
