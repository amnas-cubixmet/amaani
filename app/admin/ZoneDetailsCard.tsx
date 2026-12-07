import type {ZoneStats} from '../../lib/territory-types';

type IconName='edit'|'focus'|'user'|'oil';
function ZoneIcon({name}:{name:IconName}){
 return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
  {name==='edit'&&<><path d="m15 5 4 4M4 20l5-1L20 8a2.8 2.8 0 0 0-4-4L5 15l-1 5Z"/></>}
  {name==='focus'&&<><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/></>}
  {name==='user'&&<><circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/></>}
  {name==='oil'&&<path d="M12 3c-2.5 4-7 8.2-7 12a7 7 0 0 0 14 0c0-3.8-4.5-8-7-12Z"/>}
 </svg>
}
export default function ZoneDetailsCard({zone,onEdit,onFocus}:{zone:ZoneStats;onEdit:()=>void;onFocus:()=>void}){
 const metrics=[['Total records',zone.count],['Collected',zone.collected],['Verified',zone.verified],['Collection target',zone.target??'—']] as const;
 return <article className="territory-zone-card" aria-label={zone.name+' zone details'}>
  <header className="territory-zone-card-header">
   <h3>{zone.name}</h3>
   <div className="territory-zone-actions">
    <button type="button" className="secondary" onClick={onEdit}><ZoneIcon name="edit"/>Edit zone</button>
    <button type="button" className="secondary" onClick={onFocus}><ZoneIcon name="focus"/>Focus map</button>
   </div>
  </header>
  <dl className="territory-zone-metrics">{metrics.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  {zone.target!==null&&zone.target>0&&<progress className="territory-zone-progress" aria-label="Verified collection target progress" value={Math.min(zone.verified,zone.target)} max={zone.target}/>}
  <div className="territory-zone-info">
   <div className="territory-zone-info-row"><span className="territory-zone-info-label"><ZoneIcon name="oil"/>Monthly oil</span><div className="territory-zone-oil"><span><strong>{zone.litres.toLocaleString()}</strong> litres</span><span><strong>{zone.tins.toLocaleString()}</strong> tins</span>{zone.unknownOil>0&&<small>{zone.unknownOil} unknown</small>}</div></div>
   <div className="territory-zone-info-row"><span className="territory-zone-info-label"><ZoneIcon name="user"/>Assigned staff</span><span className="territory-zone-staff">{zone.staff||'Unassigned'}</span></div>
  </div>
 </article>
}
