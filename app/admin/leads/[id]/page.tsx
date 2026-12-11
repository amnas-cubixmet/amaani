'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {useParams,useRouter} from 'next/navigation';
import Link from 'next/link';
import BusinessDetailsCard from '../../BusinessDetailsCard';
import BusinessForm from '../../../BusinessForm';
import type {TerritoryPoint} from '../../../../lib/territory-types';
import type {Business} from '../../../../lib/business';
import '../../territory.css';
import '../../leads.css';
import MobileNav from '../../MobileNav';
import '../../mobile-nav.css';
type LeadData={point:TerritoryPoint;role:'admin'|'staff';zoneName?:string;areaName?:string};
export default function LeadPage(){
 const {id}=useParams<{id:string}>(),router=useRouter();
 const [data,D]=useState<LeadData|null>(null),[error,E]=useState(''),[message,M]=useState(''),[loading,L]=useState(true),[busy,B]=useState(false),[editing,S]=useState(false),[online,O]=useState(true);
 const running=useRef(false),editor=useRef<HTMLElement>(null);
 const load=useCallback(async(signal?:AbortSignal)=>{
  const r=await fetch('/api/leads/'+encodeURIComponent(id),{cache:'no-store',signal});
  const j=await r.json();
  if(r.status===401){router.replace('/admin?tab=Leads');throw Error('Sign in required')}
  if(!r.ok)throw Error(j.error||'Lead unavailable');
  D(j as LeadData);
 },[id,router]);
 useEffect(()=>{const c=new AbortController();L(true);D(null);S(false);E('');M('');load(c.signal).catch(e=>{if(!c.signal.aborted)E(e instanceof Error?e.message:'Lead unavailable')}).finally(()=>{if(!c.signal.aborted)L(false)});return()=>c.abort()},[load]);
 useEffect(()=>{const update=()=>O(navigator.onLine);update();window.addEventListener('online',update);window.addEventListener('offline',update);return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update)}},[]);
 useEffect(()=>{if(editing)editor.current?.scrollIntoView({block:'start',behavior:'auto'})},[editing]);
 async function refresh(){if(running.current)return;running.current=true;B(true);E('');try{await load()}catch(e){E(e instanceof Error?e.message:'Refresh failed')}finally{running.current=false;B(false)}}
 async function mutate(url:string,body:Record<string,unknown>,success:string,closeEditor=false){
  if(running.current||!navigator.onLine)return false;
  running.current=true;B(true);E('');M('');
  try{
   const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
   const j=await r.json();if(r.status===401){router.replace('/admin?tab=Leads');throw Error('Sign in required')}if(!r.ok)throw Error(j.error||'Unable to save');
   M(success);if(closeEditor)S(false);
   try{await load()}catch{E('Saved, but unable to refresh. Refresh before editing again.');D(null)}
   return true;
  }catch(e){E(e instanceof Error?e.message:'Unable to save');return false}
  finally{running.current=false;B(false)}
 }
 const point=data?.point;
 function save(values:Business,_consent?:string,gpsRecaptured?:boolean){if(!point)return Promise.resolve(false);return mutate('/api',{action:'submit',locationId:point._id,values,gpsRecaptured,expectedUpdatedAt:point.updatedAt},'Business details saved successfully.',true)}
 return <main className="lead-detail-page lead-mobile-shell">
  <header className="lead-detail-top"><Link className="secondary" href="/admin?tab=Leads">‹ Back to leads</Link><span className="lead-brand">AMAANI</span><button type="button" className="secondary" disabled={busy||loading||!online||editing} onClick={()=>void refresh()}>Refresh</button></header>
  <div className="lead-detail-heading"><p className="eyebrow">BUSINESS LEAD</p><h1>{point?.name||'Lead details'}</h1>{point&&<span className={'tag '+point.status}>{point.status}</span>}</div>
  {!online&&<p className="error" role="status">Offline. Reconnect to load or update this lead.</p>}
  {error&&!editing&&<p className="error" role="alert">{error}</p>}
  {message&&<p className="lead-success" role="status">{message}</p>}
  {loading?<section className="panel" role="status">Loading lead details…</section>:point&&data?<><BusinessDetailsCard point={point} zoneName={data.zoneName} areaName={data.areaName} busy={busy||!online||editing} onClose={()=>router.push('/admin?tab=Leads')} onEdit={()=>S(true)} onVerify={data.role==='admin'?()=>void mutate('/api/territory',{action:'verify',id:point._id,updatedAt:point.updatedAt,verified:!point.verified},'Verification updated.'):undefined}/>
  <div className="lead-detail-actions"><button type="button" className="secondary" disabled={busy||!online||editing} onClick={()=>void mutate('/api',{action:'revisit',locationId:point._id},'Marked for revisit.')}>Mark revisit</button></div>
  {(point.form1?.notes||point.form2)&&<section className="panel"><h2>Previous collection information</h2>{point.form1?.notes&&<p>{point.form1.notes}</p>}{point.form2&&<p>{[point.form2.requirement,point.form2.contact,point.form2.notes].filter(Boolean).join(' · ')}</p>}</section>}
  {editing&&<section ref={editor} className="panel field-collection-panel lead-editor"><div className="toolbar"><h2>Edit business</h2><button type="button" className="secondary" disabled={busy} onClick={()=>{S(false);E('')}}>Cancel</button></div><BusinessForm key={point._id+':'+(point.updatedAt||'legacy')} initial={point} busy={busy||!online} serverError={error} onSave={save}/></section>}</>:<section className="panel"><h2>Lead unavailable</h2><button type="button" disabled={!online||busy} onClick={()=>void refresh()}>Try again</button></section>}
  <MobileNav active="Leads"/>
 </main>
}
