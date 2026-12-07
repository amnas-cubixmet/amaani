'use client';
import {useEffect,useId,useState} from 'react';
import {installMode,installPlatform,installInstructions} from '../lib/pwa-install.mjs';
import type {InstallMode} from '../lib/pwa-install.mjs';
import './pwa-install.css';

type NativePrompt=Event&{prompt:()=>Promise<unknown>;userChoice:Promise<{outcome:'accepted'|'dismissed'}>};
type InstallWindow=Window&{__amaaniInstallPrompt?:NativePrompt|null;__amaaniInstalled?:boolean};
const iw=()=>window as InstallWindow;
function isInstalled(){return window.matchMedia('(display-mode: standalone)').matches||(navigator as Navigator&{standalone?:boolean}).standalone===true||iw().__amaaniInstalled===true}
export default function AppInstall({variant='collection'}:{variant?:'collection'|'admin'|'login'}){
 const [mode,M]=useState<InstallMode|null>(null),[open,O]=useState(false),[busy,B]=useState(false),[feedback,F]=useState('');
 const id=useId();
 useEffect(()=>{
  const refresh=()=>{const next=installMode({installed:isInstalled(),secure:window.isSecureContext,production:process.env.NODE_ENV==='production',prompt:!!iw().__amaaniInstallPrompt,platform:installPlatform(navigator.userAgent,navigator.maxTouchPoints)});M(next);if(next==='installed')O(false)};
  refresh();const display=window.matchMedia('(display-mode: standalone)');
  window.addEventListener('amaani-install-change',refresh);display.addEventListener('change',refresh);
  return()=>{window.removeEventListener('amaani-install-change',refresh);display.removeEventListener('change',refresh)};
 },[]);
 useEffect(()=>{
  // Collection already registers/prepares its own worker. Admin needs registration
  // to offer installation too; never pass private admin HTML or data to the cache.
  if(variant==='collection'||process.env.NODE_ENV!=='production'||!window.isSecureContext||!('serviceWorker' in navigator))return;
  if(!navigator.onLine)return;
  void (async()=>{try{
   await navigator.serviceWorker.register('/collection-sw.js',{scope:'/',type:'module',updateViaCache:'none'});
   const reg=await navigator.serviceWorker.ready;
   reg.active?.postMessage({type:'PREPARE_COLLECTION',path:'/collection',assets:[]});
  }catch{/* Installation guidance still works; collection can prepare on first launch. */}})();
 },[variant]);
 async function activate(){
  if(busy)return;
  const prompt=iw().__amaaniInstallPrompt;
  if(mode==='native'&&prompt){
   B(true);F('');O(false);
   try{
    // Must be invoked directly by the user's click, before any network request.
    await prompt.prompt();const choice=await prompt.userChoice;
    F(choice.outcome==='accepted'?'Installation accepted. Open AMAANI from your home screen or app menu when it appears.':'Installation dismissed. You can use your browser menu later.');
   }catch{F('Installation prompt unavailable. Use your browser menu if installation is offered.')}
   finally{if(iw().__amaaniInstallPrompt===prompt)iw().__amaaniInstallPrompt=null;window.dispatchEvent(new Event('amaani-install-change'));B(false);if(!isInstalled())O(true)}
   return;
  }
  F('');O(v=>!v);
 }
 if(mode==='installed'||mode===null)return null;
 const fallback=mode==='native'?installPlatform(typeof navigator==='undefined'?'':navigator.userAgent,typeof navigator==='undefined'?0:navigator.maxTouchPoints):mode;
 return <div className={'app-install app-install-'+variant}>
  <button type="button" className={variant==='admin'?'nav app-install-button':'secondary app-install-button'} onClick={()=>void activate()} disabled={busy} aria-expanded={open} aria-controls={id}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>{busy?'Opening installer…':'Download App'}</button>
  {open&&<div className="app-install-help" id={id}><div className="app-install-help-head"><strong>Install AMAANI</strong><button type="button" className="secondary app-install-close" aria-label="Close installation instructions" onClick={()=>O(false)}>×</button></div>{feedback&&<p role="status">{feedback}</p>}<p>{installInstructions(fallback)}</p><p>Open the collection page online once and wait for “Offline app ready on this device” before collecting offline. Keep the same browser storage until pending records are synchronized.</p>{variant!=='collection'&&<a href="/collection" className="secondary">Open collection</a>}</div>}
 </div>
}
