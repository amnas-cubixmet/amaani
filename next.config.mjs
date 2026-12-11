import {readFileSync} from 'node:fs';
const photos=JSON.parse(readFileSync(new URL('./app/trading-photos.json',import.meta.url),'utf8'));
/** @type {import('next').NextConfig} */
const nextConfig={
 images:{
  remotePatterns:Object.values(photos).map(p=>new URL(p.src)),
  formats:['image/webp'],
  minimumCacheTTL:86400,
  qualities:[75]
 },
 async headers(){return [{source:'/trading-photos/:file',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]}]}
};
export default nextConfig;
