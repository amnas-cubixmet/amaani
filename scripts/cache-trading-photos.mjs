import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const photos=JSON.parse(await readFile(path.join(root,'app/trading-photos.json'),'utf8'));
const dest=path.join(root,'public/trading-photos');
const cache={};
await mkdir(dest,{recursive:true});
const localProducts=JSON.parse(await readFile(path.join(root,'app/trading-optimized-images.json'),'utf8'));
const entries=Object.entries(photos).filter(([name])=>name==='hero'||name==='cargo'||!localProducts[name]);
async function save([name,photo]){
 try{
  if(!/^[a-z]+$/.test(name))throw Error('Invalid image key');
  const u=new URL(photo.src);
  if(u.protocol!=='https:'||u.hostname!=='thumb.wikimedia.org'||!u.pathname.startsWith('/wikipedia/commons/thumb/'))throw Error('Invalid photo source');
  const response=await fetch(u,{signal:AbortSignal.timeout(10000),headers:{'User-Agent':'AMAANI website image cache (https://amaani-7he3.vercel.app/)','Accept':'image/jpeg'}});
  if(!response.ok)throw Error('HTTP '+response.status);
  if(!/^image\/jpeg(?:;|$)/i.test(response.headers.get('content-type')||''))throw Error('Unexpected image content type');
  const reader=response.body?.getReader();
  if(!reader)throw Error('No response body');
  const chunks=[];let total=0;
  while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>5*1024*1024){await reader.cancel();throw Error('Image too large')}chunks.push(value)}
  const bytes=Buffer.concat(chunks);
  if(bytes.length<100||bytes[0]!==255||bytes[1]!==216||bytes.at(-2)!==255||bytes.at(-1)!==217)throw Error('Invalid JPEG');
  const hash=createHash('sha256').update(bytes).digest('hex').slice(0,16);
  const filename=name+'-'+hash+'.jpg';
  await writeFile(path.join(dest,filename),bytes);
  cache[name]='/trading-photos/'+filename;
  console.log('[photos] cached '+name+' ('+Math.round(bytes.length/1024)+' KB)');
 }catch(error){console.warn('[photos] '+name+': '+(error instanceof Error?error.message:'Download failed')+'; using direct browser image fallback')}
}
for(let i=0;i<entries.length;i+=3)await Promise.all(entries.slice(i,i+3).map(save));
await writeFile(path.join(root,'app/trading-photo-cache.json'),JSON.stringify(cache,null,2)+'\n');
console.log('[photos] '+Object.keys(cache).length+'/'+entries.length+' locally cached');
