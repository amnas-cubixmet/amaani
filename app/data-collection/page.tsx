'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import BusinessForm from '../BusinessForm';
import AppInstall from '../AppInstall';
import FieldIcon from '../FieldIcon';
import type {Business} from '../../lib/business';
import {listRecords,saveRecord,getEditable,syncRecords} from '../../public/collection-queue';
import type {QueueRecord,EditRecord} from '../../public/collection-queue';
import './collection.css';

async function registerBackground(){
 if(process.env.NODE_ENV!=='production'||!('serviceWorker' in navigator))return;
 try{
  const reg=await navigator.serviceWorker.getRegistration('/');
  const sync=(reg as (ServiceWorkerRegistration&{sync?:{register:(tag:string)=>Promise<void>}})|undefined)?.sync;
  if(sync)await sync.register('amaani-collection-sync');
 }catch{/* Foreground retries remain available. */}
}
export default function Collection(){
 const [busy,B]=useState(false),[error,E]=useState(''),[message,M]=useState(''),[saved,S]=useState(false);
 const [online,O]=useState(true),[rows,R]=useState<QueueRecord[]>([]),[syncing,Y]=useState(false),[ready,Q]=useState(false),[offlineReady,F]=useState(false),[edit,D]=useState<EditRecord|null>(null),[formKey,K]=useState(0);
 const submitting=useRef(false),running=useRef(false),mounted=useRef(false);
 const refresh=useCallback(async()=>{const items=await listRecords();if(mounted.current){R(items);Q(true)}return items},[]);
 const sync=useCallback(async(force=false)=>{
  if(running.current||!navigator.onLine)return;
  running.current=true;Y(true);
  try{const result=await syncRecords(force);const items=await refresh();if(result.synced&&!items.length&&mounted.current)M('All records synchronized successfully.');if(items.some(r=>!r.blocked))void registerBackground()}
  catch{if(mounted.current)E('Unable to access the synchronization queue. Reopen the app and retry.')}
  finally{running.current=false;if(mounted.current)Y(false)}
 },[refresh]);
 useEffect(()=>{
  mounted.current=true;O(navigator.onLine);
  refresh().then(()=>void sync()).catch(()=>E('Local storage is unavailable. Enable browser storage and reopen the app before collecting data.'));
  const connection=()=>{O(navigator.onLine);if(navigator.onLine)void sync()};
  const visible=()=>{if(document.visibilityState==='visible'){connection();void refresh().catch(()=>{})}};
  const workerMessage=(event:MessageEvent)=>{if(event.data?.type==='COLLECTION_SYNC'){void refresh().then(items=>{if(event.data.synced&&!items.length)M('All records synchronized successfully.')}).catch(()=>{})}};
  window.addEventListener('online',connection);window.addEventListener('offline',connection);document.addEventListener('visibilitychange',visible);
  navigator.serviceWorker?.addEventListener('message',workerMessage);
  const timer=window.setInterval(()=>{if(document.visibilityState==='visible'){void refresh().catch(()=>{});if(navigator.onLine)void sync()}},10000);
  return()=>{mounted.current=false;window.removeEventListener('online',connection);window.removeEventListener('offline',connection);document.removeEventListener('visibilitychange',visible);navigator.serviceWorker?.removeEventListener('message',workerMessage);window.clearInterval(timer)};
 },[refresh,sync]);
 useEffect(()=>{
  if(!('serviceWorker' in navigator)||!window.isSecureContext)return;
  // Next.js development assets can change under the same URL during Fast Refresh.
  // Retire only our collection worker; never clear IndexedDB or pending records.
  if(process.env.NODE_ENV!=='production'){
   void (async()=>{
    try{
     const reg=await navigator.serviceWorker.getRegistration('/');
     const workers=[reg?.active,reg?.waiting,reg?.installing];
     if(reg&&workers.some(w=>w&&new URL(w.scriptURL).pathname==='/collection-sw.js'))await reg.unregister();
    }catch{/* Development still works without the worker. */}
   })();
   return;
  }
  let active=true;
  const prepare=async()=>{
   try{
    const existing=await navigator.serviceWorker.getRegistration('/');
    const registration=!navigator.onLine&&existing?existing:await navigator.serviceWorker.register('/collection-sw.js',{scope:'/',type:'module',updateViaCache:'none'});
    if(!active)return;
    const worker=(await navigator.serviceWorker.ready).active;
    if(!worker||!active)return;
    const assets=performance.getEntriesByType('resource').map(e=>e.name).filter(u=>{try{const x=new URL(u);return x.origin===location.origin&&x.pathname.startsWith('/_next/static/')}catch{return false}});
    const channel=new MessageChannel();channel.port1.onmessage=e=>{if(active)F(e.data?.ok===true);channel.port1.close()};
    worker.postMessage({type:'PREPARE_COLLECTION',path:location.pathname,assets},[channel.port2]);
    if(registration.active)void registerBackground();
   }catch{/* The form can still save locally; offline reopening is not yet ready. */}
  };
  if(document.readyState==='complete')void prepare();else window.addEventListener('load',prepare,{once:true});
  window.addEventListener('online',prepare);
  return()=>{active=false;window.removeEventListener('load',prepare);window.removeEventListener('online',prepare)};
 },[]);
 async function submit(values:Business,consentedAt?:string){
  if(submitting.current)return false;
  submitting.current=true;B(true);E('');M('');
  try{
   if(!consentedAt)throw new Error('Explicit consent is required.');
   if(navigator.storage?.persist)void navigator.storage.persist().catch(()=>false);
   const id=await saveRecord(values,consentedAt,edit||undefined);
   D(null);S(true);
   M(navigator.onLine?'Saved on this device. Synchronization pending.':'Saved offline. Your data will sync automatically when internet is available.');
   try{await refresh();void registerBackground();if(navigator.onLine){await sync();const remaining=await refresh();if(!remaining.some(r=>r.id===id))M('Business details saved successfully.')}}catch{E('Record saved locally. Reopen the app to resume synchronization.')}
   return true;
  }catch(e){E(e instanceof Error?e.message:'Unable to save on this device. Your form is still available.');return false}
  finally{submitting.current=false;B(false)}
 }
 async function startEdit(row:QueueRecord){
  if(busy)return;
  try{const record=await getEditable(row.id);D(record);K(k=>k+1);S(false);E('');M('');window.scrollTo({top:0,behavior:'auto'})}
  catch(e){E(e instanceof Error?e.message:'Record is no longer editable.');void refresh().catch(()=>{})}
 }
 const failed=rows.some(r=>r.error),locked=rows.some(r=>r.blocked);
 const status=syncing?'Synchronizing':failed?'Sync failed':rows.length?'Pending sync':message.includes('successfully')?'Successfully synchronized':online?'Online':'Offline';
 return <main className="collection-page">
  <header className="collection-header"><nav className="collection-app-nav" aria-label="Collection navigation"><div className="brand">AMAANI</div><AppInstall/></nav><div className="field-header collection-title-row"><h1>Collection</h1><div className="field-header-controls"><span className={'field-connection'+(online?'':' offline')} role="status"><i aria-hidden="true"/>{online?'Online':'Offline'}</span><button type="button" className="secondary field-refresh" aria-label="Refresh synchronization status" title="Refresh synchronization status" disabled={busy||syncing} onClick={()=>{void refresh().then(()=>online?sync(true):undefined).catch(()=>E('Unable to refresh the local queue.'))}}><FieldIcon name="refresh"/></button></div></div></header>
  <section className="panel collection-sync" aria-label="Synchronization">
   <div className="sync-top"><strong>Synchronization</strong><span aria-live="polite">{status} · {rows.length} pending</span></div>
   <button type="button" className="secondary" disabled={!online||syncing||!rows.some(r=>!r.blocked)} onClick={()=>void sync(true)}>{syncing?'Synchronizing…':'Sync Now'}</button>
   <p className="muted">{process.env.NODE_ENV!=='production'?'Offline saving is available. Test offline reopening with a production build.':offlineReady?'Offline app ready on this device.':'Open this page online once and allow storage to prepare offline reopening.'}</p>
   {locked&&<p className="gps-failure" role="alert">A record was rejected. It remains on this device; contact the administrator. It will not overwrite server data.</p>}
   {rows.length>0&&<details><summary>Pending records ({rows.length})</summary>{rows.map((r,i)=><div className="queue-row" key={r.id}><div><strong>Record {i+1}</strong><small>{new Date(r.createdAt).toLocaleString()} · v{r.revision}</small>{r.error&&<small>{r.error}</small>}</div>{r.attempts===0&&!r.lease&&<button className="secondary" type="button" disabled={busy} onClick={()=>void startEdit(r)}>Edit</button>}</div>)}</details>}
   {message&&<p className="sync-message" role="status">{message}</p>}
  </section>
  {error&&<p role="alert" className="error">{error}</p>}
  {saved?<section className="panel collection-success"><h2>Record saved</h2><p>Keep this device and browser storage available until all pending records are synchronized.</p><button disabled={busy} onClick={()=>{S(false);E('');M('');K(k=>k+1)}}>Register another business</button></section>:<section className="panel collection-panel">{edit&&<div className="toolbar"><strong>Editing local record</strong><button className="secondary" disabled={busy} type="button" onClick={()=>{D(null);K(k=>k+1);E('')}}>Cancel edit</button></div>}<BusinessForm key={formKey} initial={edit?{...edit.values,_id:edit.id,status:'pending'}:undefined} publicForm busy={busy||!ready} onSave={submit}/></section>}
  <p className="collection-privacy muted">Use a trusted, screen-locked device. Clearing browser data or private browsing may erase pending records. Keep the app open or reopen it online to complete sync.</p>
 </main>
}
