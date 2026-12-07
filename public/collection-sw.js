import {syncRecords,listRecords} from './collection-queue.js';
const CACHE='amaani-public-collection-shell-v1';
const ROUTES=['/collection','/data-collection'];
const STATIC='/_next/static/';
const publicFiles=['/collection.webmanifest','/collection-192.png','/collection-512.png','/collection-maskable-192.png','/collection-maskable-512.png','/collection-apple-180.png','/pwa-install-bootstrap.js'];
const isCollection=path=>ROUTES.includes(path.replace(/\/$/,''));
const isStatic=url=>url.origin===self.location.origin&&url.pathname.startsWith(STATIC);
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
async function putAsset(cache,url){
 const u=new URL(url,self.location.origin);
 if(!isStatic(u)&&!(u.origin===self.location.origin&&publicFiles.includes(u.pathname)))return;
 if(isStatic(u)&&await cache.match(u.href))return;
 const res=await fetch(u.href,{credentials:'omit',cache:'reload'});
 if(!res.ok||res.redirected)throw new Error('Offline asset unavailable');
 await cache.put(u.href,res);
}
async function prepare(path,assets){
 const cache=await caches.open(CACHE);
 const canonical=path.replace(/\/$/,'');
 if(!isCollection(canonical))return false;
 try{
  const res=await fetch(canonical,{credentials:'omit',cache:'reload',headers:{Accept:'text/html'}});
  if(!res.ok||res.redirected||!res.headers.get('content-type')?.includes('text/html'))throw new Error('Collection page unavailable');
  const html=await res.clone().text();
  const links=[...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map(m=>m[1].replaceAll('&amp;','&'));
  const required=[...new Set([...links,...assets,...publicFiles])];
  await Promise.all(required.map(url=>putAsset(cache,url)));
  // Include font and image dependencies referenced by the shell's stylesheets.
  for(const url of required){
   const u=new URL(url,self.location.origin);
   if(!isStatic(u)||!u.pathname.endsWith('.css'))continue;
   const response=await cache.match(u.href);if(!response)continue;
   const css=await response.text();
   const deps=[...css.matchAll(/url\(\s*['"]?([^'"\s)]+)['"]?\s*\)/g)].map(m=>new URL(m[1],u).href).filter(x=>isStatic(new URL(x)));
   await Promise.all(deps.map(x=>putAsset(cache,x)));
  }
  // Save the shell only after its required assets have been cached.
  await cache.put(canonical,res);
  return true;
 }catch{return !!await cache.match(canonical)}
}
self.addEventListener('message',event=>{
 if(event.data?.type!=='PREPARE_COLLECTION')return;
 const path=event.data.path,assets=Array.isArray(event.data.assets)?event.data.assets.filter(x=>typeof x==='string').slice(0,500):[];
 if(typeof path!=='string'||!isCollection(path))return;
 event.waitUntil((async()=>{
  const ok=await prepare(path,assets);
  event.ports[0]?.postMessage({ok});
  // The two public route aliases can also be opened after setup.
  if(ok)for(const route of ROUTES)if(route!==path.replace(/\/$/,''))await prepare(route,[]);
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin)return;
 if(req.mode==='navigate'&&isCollection(u.pathname)){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE),key=u.pathname.replace(/\/$/,'');
   const saved=await cache.match(key);
   try{
    // Prefer current HTML whenever the network responds; do not race a stale shell against a slow build.
    const network=await fetch(req,{cache:'no-store'});
    return network.status>=500&&saved?saved:network;
   }catch{return saved||new Response('Offline setup is incomplete. Reopen AMAANI while online.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}
  })());
  return;
 }
 if(isStatic(u)||publicFiles.includes(u.pathname)){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE),saved=await cache.match(req);
   // Network first avoids mixing stale development chunks with current HTML.
   try{
    const res=await fetch(req,{cache:'no-cache'});
    if(!res.ok)return saved&&isStatic(u)&&(res.status===404||res.status>=500)?saved:res;
    let fromCollection=false;try{fromCollection=isCollection(new URL(req.referrer).pathname)}catch{}
    if(!res.redirected&&(saved||fromCollection||publicFiles.includes(u.pathname)))await cache.put(req,res.clone());
    return res;
   }catch(e){if(saved)return saved;throw e}
  })());
 }
 // No API, authenticated page, RSC data, or cross-origin response caching.
});
self.addEventListener('sync',event=>{
 if(event.tag!=='amaani-collection-sync')return;
 event.waitUntil((async()=>{
  const result=await syncRecords();
  const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of clients)if(isCollection(new URL(client.url).pathname))client.postMessage({type:'COLLECTION_SYNC',...result});
  if((await listRecords()).some(r=>!r.blocked))throw new Error('Pending collection records remain');
 })());
});
