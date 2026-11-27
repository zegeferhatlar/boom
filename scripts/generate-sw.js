import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
async function walk(dir,prefix=''){
  const entries=await readdir(dir,{withFileTypes:true});
  const files=await Promise.all(entries.map(e=>e.isDirectory()?walk(join(dir,e.name),prefix+e.name+'/'):[prefix+e.name]));
  return files.flat().filter(f=>f!=='sw.js').sort();
}
const files=await walk('dist');const hash=createHash('sha256');
for(const file of files){hash.update(file);hash.update(await readFile(join('dist',file)));}
const name='boom-pwa-'+hash.digest('hex').slice(0,16);
await writeFile('dist/sw.js',`const CACHE=${JSON.stringify(name)};const FILES=${JSON.stringify(files.map(f=>'./'+f))};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('boom-pwa-')&&k!==CACHE).map(k=>caches.delete(k)))),self.clients.claim()])));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));return;}e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(hit=>hit||fetch(e.request)));});\n`);
