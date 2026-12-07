'use client';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import dynamic from 'next/dynamic';
import type {TerritoryData,ZoneStats} from '../../lib/territory-types';
import type {Dataset,Zone} from '../../lib/territory-geo.mjs';
import raw from '../../data/malappuram.json';
import ZoneDetailsCard from './ZoneDetailsCard';
import BusinessDetailsCard from './BusinessDetailsCard';
import './territory.css';
const dataset=raw as unknown as Dataset;
const DistrictMap=dynamic(()=>import('./TerritoryMap'),{ssr:false,loading:()=> <div className="territory-map skeleton">Loading district map…</div>});
const clean=(z:ZoneStats):Zone=>({id:z.id,name:z.name,members:z.members,target:z.target,staff:z.staff});
export default function TerritoryDashboard({onEdit}:{onEdit:(id:string)=>void}){
 const [data,D]=useState<TerritoryData|null>(null),[error,E]=useState(''),[busy,B]=useState(false),[selected,S]=useState(''),[business,P]=useState(''),[focus,F]=useState(0),[search,Q]=useState(''),[category,C]=useState(''),[scope,G]=useState('all'),[onlyZone,Z]=useState(false),[showZones,H]=useState(true),[showStats,V]=useState(true),[draft,J]=useState<Zone|null>(null),[memberQuery,M]=useState(''),[draftVersion,W]=useState(0);
 const [browseCards,setBrowseCards]=useState(false),[cardPage,setCardPage]=useState(0);
 const inflight=useRef(false);
 const load=useCallback(async()=>{if(inflight.current)return;inflight.current=true;try{const r=await fetch('/api/territory',{cache:'no-store'}),j=await r.json();if(!r.ok){if(r.status===403)D(null);throw Error(j.error||'Coverage unavailable')}D(j);E('')}catch(e){E(e instanceof Error?e.message:'Coverage unavailable')}finally{inflight.current=false}},[]);
 useEffect(()=>{void load();const timer=window.setInterval(()=>{if(document.visibilityState==='visible'&&navigator.onLine)void load()},30000);const resume=()=>{if(document.visibilityState==='visible')void load()};window.addEventListener('online',resume);document.addEventListener('visibilitychange',resume);return()=>{clearInterval(timer);window.removeEventListener('online',resume);document.removeEventListener('visibilitychange',resume)}},[load]);
 async function post(body:unknown){B(true);E('');try{const r=await fetch('/api/territory',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),j=await r.json();if(!r.ok)throw Error(j.error||'Save failed');await load();return true}catch(e){E(e instanceof Error?e.message:'Save failed');return false}finally{B(false)}}
 const zones=data?.zones||[],points=data?.points||[];
 const zone=zones.find(z=>z.id===selected),point=points.find(p=>p._id===business);
 const names=useMemo(()=>new Map(dataset.localBodies.features.map(f=>[f.properties.id,f.properties])),[]);
 const matches=zones.filter(z=>[z.name,...z.members.map(id=>{const p=names.get(id);return [p?.name,p?.ml,p?.block].join(' ')})].join(' ').toLowerCase().includes(search.toLowerCase()));
 const cardPageSize=6,cardPages=Math.max(1,Math.ceil(matches.length/cardPageSize)),activeCardPage=Math.min(cardPage,cardPages-1);
 const cardZones=browseCards?matches.slice(activeCardPage*cardPageSize,(activeCardPage+1)*cardPageSize):zone?[zone]:[];
 const shown=useMemo(()=>points.filter(p=>(!category||p.category===category)&&(!onlyZone||!selected||p.zoneId===selected)&&(scope==='all'||(scope==='review'?(p.membership!=='inside'||!!p.gpsReview):scope==='unverified'?p.status==='collected'&&!p.verified:p.verified))&&[p.name,p.address,p.phone,p.form1?.phone,p.category,names.get(p.bodyId||'')?.name,zones.find(z=>z.id===p.zoneId)?.name].join(' ').toLowerCase().includes(search.toLowerCase())),[points,category,onlyZone,selected,scope,search,names,zones]);
 function selectZone(id:string){S(id);P('');setBrowseCards(false)}
 function openDraft(z?:ZoneStats){if(!data)return;J(z?clean(z):{id:'custom:'+crypto.randomUUID(),name:'',members:[],target:null,staff:null});W(data.version);M('')}
 async function saveZone(){
  if(!data||!draft||!draft.name.trim()||!draft.members.length)return;
  if(draftVersion!==data.version){E('Territories changed while editing. Close and reopen the editor.');return}
  const chosen=new Set(draft.members),previous=zones.find(z=>z.id===draft.id);
  // Move units atomically. Units released from an edited zone return to their own local zone.
  const next=zones.filter(z=>z.id!==draft.id).map(clean).map(z=>{const members=z.members.filter(id=>!chosen.has(id));return {...z,members,target:members.length!==z.members.length?null:z.target}}).filter(z=>z.members.length);
  for(const id of previous?.members||[])if(!chosen.has(id)){const original='local:'+id;const key=next.some(z=>z.id===original)||draft.id===original?'released:'+id:original;next.push({id:key,name:names.get(id)?.name||id,members:[id],target:null,staff:null})}
  next.push({...draft,name:draft.name.trim()});
  if(await post({action:'zones',version:draftVersion,zones:next})){S(draft.id);J(null)}
 }
 const collected=points.filter(p=>p.status==='collected').length,verified=points.filter(p=>p.verified).length,review=points.filter(p=>p.membership!=='inside'||!!p.gpsReview).length;
 return <section className="territory-dashboard">
  <div className="territory-heading"><div><h2>District coverage</h2><p className="muted">106 local bodies · target-based collection progress</p></div><button className="secondary" onClick={()=>void load()}>Refresh data</button></div>
  {error&&<p className="error" role="alert">{error}{data?' · Displaying last successful data.':''}</p>}
  {!data?<div className="panel">{error?'Coverage unavailable.':'Loading server-confirmed coverage…'}</div>:<>
  <button className="secondary territory-stat-toggle" onClick={()=>V(x=>!x)} aria-expanded={showStats}>{showStats?'Hide':'Show'} statistics</button>
  {showStats&&<div className="territory-stats">{[['Operational zones',zones.length],['Collected businesses',collected],['Verified businesses',verified],['Completed zones',zones.filter(z=>z.state==='completed').length],['Active zones',zones.filter(z=>z.state==='active').length],['Pending zones',zones.filter(z=>z.state==='pending').length],['Targets unavailable',zones.filter(z=>z.state==='unknown').length],['Location review',review]].map(([label,value])=><div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div>}
  <div className="territory-filters"><input value={search} onChange={e=>Q(e.target.value)} placeholder="Search business or area" aria-label="Search businesses and areas"/><select value={category} onChange={e=>C(e.target.value)} aria-label="Business category"><option value="">All categories</option>{[...new Set(points.map(p=>p.category))].sort().map(c=><option key={c}>{c}</option>)}</select><select value={scope} onChange={e=>G(e.target.value)} aria-label="Record filter"><option value="all">All records</option><option value="review">Location review</option><option value="unverified">Awaiting verification</option><option value="verified">Verified only</option></select><label className="territory-check"><input type="checkbox" checked={onlyZone} onChange={e=>Z(e.target.checked)}/> Selected zone only</label></div>
  <div className={'territory-grid'+(!showZones?' territory-sidebar-closed':'')}>
   <div className="territory-map-column"><DistrictMap zones={zones} points={shown} selected={selected} onZone={selectZone} onBusiness={P} focus={focus}/><p className="muted">Map colors reflect verified targets, not area surveyed. Locations outside the district, unmatched or ambiguous boundaries, and records with unknown or low GPS accuracy require review.</p></div>
   <div className="territory-sidebar"><div className="toolbar"><h3>Territories</h3><button className="secondary" onClick={()=>H(v=>!v)} aria-expanded={showZones}>{showZones?'Hide':'Show'}</button></div>
    {showZones&&<><button onClick={()=>openDraft()}>Create zone</button><div className="territory-zone-list">{matches.map(z=><button key={z.id} className={'secondary territory-zone-item'+(z.id===selected?' selected':'')} onClick={()=>{selectZone(z.id);F(v=>v+1)}}><span>{z.name}</span><span>{z.verified}/{z.target??'—'}</span></button>)}</div></>}
   </div>
  </div>
  <section className="territory-zone-card-region" aria-label="Zone details">
   <div className="territory-zone-card-controls"><h3>{browseCards?'Zone cards':'Selected zone'}</h3><button type="button" className="secondary" aria-expanded={browseCards} onClick={()=>{setBrowseCards(v=>!v);setCardPage(0)}}>{browseCards?'Back to selected zone':'Browse zone cards'}</button></div>
   {cardZones.length>0?<div className={'territory-zone-card-grid'+(browseCards?' is-browsing':'')}>{cardZones.map(z=><ZoneDetailsCard key={z.id} zone={z} onEdit={()=>{if(z.id!==selected)selectZone(z.id);openDraft(z)}} onFocus={()=>{if(z.id!==selected)selectZone(z.id);F(v=>v+1)}}/>)}</div>:<p className="muted">{browseCards?'No matching zones.':'Select an area from the map or territory list to view its details.'}</p>}
   {browseCards&&cardPages>1&&<div className="territory-zone-card-pages"><button type="button" className="secondary" disabled={activeCardPage===0} onClick={()=>setCardPage(activeCardPage-1)}>Previous</button><small aria-live="polite">{activeCardPage+1} / {cardPages}</small><button type="button" className="secondary" disabled={activeCardPage>=cardPages-1} onClick={()=>setCardPage(activeCardPage+1)}>Next</button></div>}
  </section>
  {draft&&<section className="panel territory-detail"><h3>Zone editor</h3><p className="muted">Select complete local-body areas. Moving an area removes it from its previous zone; released areas return to standalone zones. Targets of affected previous zones are reset.</p><label>Zone name<input value={draft.name} maxLength={100} onChange={e=>J({...draft,name:e.target.value})}/></label><div className="fields"><label>Verified business target<input type="number" min="1" max="1000000" value={draft.target??''} onChange={e=>J({...draft,target:e.target.value?Number(e.target.value):null})}/></label><label>Assigned staff<select value={draft.staff||''} onChange={e=>J({...draft,staff:e.target.value||null})}><option value="">Unassigned</option>{data.staff.map(s=><option key={s}>{s}</option>)}</select></label></div><input value={memberQuery} onChange={e=>M(e.target.value)} placeholder="Find municipality or panchayat" aria-label="Find local body"/><div className="territory-members">{dataset.localBodies.features.filter(f=>[f.properties.name,f.properties.ml,f.properties.block].join(' ').toLowerCase().includes(memberQuery.toLowerCase())).map(f=><label className="territory-check" key={f.properties.id}><input type="checkbox" checked={draft.members.includes(f.properties.id)} onChange={e=>J({...draft,members:e.target.checked?[...draft.members,f.properties.id]:draft.members.filter(id=>id!==f.properties.id)})}/>{f.properties.name} · {f.properties.kind==='municipality'?'Municipality':'Panchayat'}</label>)}</div><p>{draft.members.length} selected</p><div className="toolbar"><button disabled={busy||!draft.name.trim()||!draft.members.length} onClick={()=>void saveZone()}>Save territory</button><button className="secondary" onClick={()=>J(null)}>Cancel</button></div></section>}
  {point&&<BusinessDetailsCard point={point} zoneName={zones.find(z=>z.id===point.zoneId)?.name} areaName={names.get(point.bodyId||'')?.name} busy={busy} onClose={()=>P('')} onEdit={()=>onEdit(point._id)} onVerify={()=>void post({action:'verify',id:point._id,updatedAt:point.updatedAt,verified:!point.verified})}/>}
  <section className="panel"><h3>Businesses · {shown.length}</h3><div className="territory-business-list">{shown.slice(0,200).map(p=><button className="secondary territory-zone-item" key={p._id} onClick={()=>P(p._id)}><span>{p.name}<small>{p.category} · {p.membership}</small></span><span>{p.gpsReview?'GPS review':p.verified?'Verified':'Review'}</span></button>)}</div>{shown.length>200&&<p className="muted">Showing first 200 in list; narrow the filters. All matching valid coordinates are available to the map.</p>}</section>
  <details className="panel"><summary>Field staff performance</summary>{data.staffStats.map(s=><p key={s.name}>{s.name} — {s.collected} collected / {s.verified} verified</p>)}{!data.staffStats.length&&<p>No attributed collection records.</p>}<p className="muted">Login-free submissions have no reliable staff identity. Zone assignment does not establish who collected a record.</p></details>
  <p className="muted">Last offline-capable submission received: {data.lastSync?new Date(data.lastSync).toLocaleString():'Unavailable'} · Snapshot: {new Date(data.asOf).toLocaleString()}. Refreshes every 30 seconds while visible. Boundary snapshot: OpenStreetMap / Open Data Kerala, not survey-grade; see repository source notes.</p>
 </>}
 </section>
}
