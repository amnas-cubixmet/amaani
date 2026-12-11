// Produce small, content-hashed WebP files at build time. Originals remain intact.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const mapping=JSON.parse(await readFile(path.join(root,'app/trading-product-images.json'),'utf8'));
const dest=path.join(root,'public/trading-photos');
const manifest={};
await mkdir(dest,{recursive:true});
try{
 const {default:sharp}=await import('sharp');
 for(const [key,src] of Object.entries(mapping)){
  try{
   if(typeof src!=='string'||!src.startsWith('/images/')||!src.endsWith('.png')||!Object.hasOwn(mapping,key)||!/^[a-z]+$/.test(key)||!/^[a-z-]+$/.test(src.slice(8,-4)))throw Error('Unexpected source path');
   const original=await readFile(path.join(root,'public',src.slice(1)));
   const bytes=await sharp(original).rotate().resize({width:960,height:640,fit:'inside',withoutEnlargement:true}).webp({quality:76,effort:4}).toBuffer();
   const hash=createHash('sha256').update(bytes).digest('hex').slice(0,16);
   const filename='product-'+key+'-'+hash+'.webp';
   await writeFile(path.join(dest,filename),bytes);
   manifest[key]='/trading-photos/'+filename;
   console.log('[media] '+key+': '+original.length+' -> '+bytes.length+' bytes');
  }catch(error){console.warn('[media] '+key+': '+error.message+'; original retained')}
 }
}catch(error){console.warn('[media] Sharp unavailable: '+error.message+'; Next Image fallback retained')}
await writeFile(path.join(root,'app/trading-optimized-images.json'),JSON.stringify(manifest,null,2)+'\n');
