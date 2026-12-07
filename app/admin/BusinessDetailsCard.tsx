import type {ReactNode} from 'react';
import type {TerritoryPoint} from '../../lib/territory-types';
import {directions} from '../../lib/business';
import {validGPS} from '../../lib/territory-geo.mjs';

type IconName='store'|'close'|'pin'|'phone'|'user'|'oil'|'warning'|'edit'|'check';
const paths:Record<IconName,string>={store:'M3 10l2-6h14l2 6M4 13v7h16v-7M9 20v-5h6v5M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0',close:'m6 6 12 12M18 6 6 18',pin:'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z M12 7a3 3 0 1 0 0 6 3 3 0 1 0 0-6',phone:'M6 3h4l2 5-3 2a15 15 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2Z',user:'M12 4a4 4 0 1 0 0 8 4 4 0 1 0 0-8M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',oil:'M12 3c-2.5 4-7 8.2-7 12a7 7 0 0 0 14 0c0-3.8-4.5-8-7-12Z',warning:'M12 3 2 21h20L12 3ZM12 9v5m0 3v.1',edit:'m15 5 4 4M4 20l5-1L20 8a2.8 2.8 0 0 0-4-4L5 15l-1 5Z',check:'m5 12 4 4L19 6'};
function Icon({name}:{name:IconName}){return <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>}
function Info({label,children,icon,wide=false}:{label:string;children:ReactNode;icon?:IconName;wide?:boolean}){return <div className={'crm-info'+(wide?' crm-wide':'')}><dt>{icon&&<Icon name={icon}/>} {label}</dt><dd>{children}</dd></div>}
const present=(v:unknown)=>typeof v==='string'&&v.trim()?v.trim():null;
const numeric=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
function phoneHref(phone:string|null){if(!phone||!/^\+?[0-9 ()-]+$/.test(phone))return null;const value=phone.replace(/[ ()-]/g,'');return /^\+?\d{7,15}$/.test(value)?'tel:'+value:null}
function amount(value:unknown,unit:unknown){return numeric(value)?value.toLocaleString('en-IN')+(unit==='litres'||unit==='tins'?' '+unit:' (unit unknown)'):'Unknown'}
function unitAmount(value:unknown,unit:unknown,wanted:'litres'|'tins'){return !numeric(value)||!(unit==='litres'||unit==='tins')?'Unknown':unit===wanted?value.toLocaleString('en-IN'):'Not applicable'}
const coverage={inside:'Inside Malappuram',outside:'Outside Malappuram',invalid:'Invalid coordinates',ambiguous:'Ambiguous area',uncovered:'Area unmatched'} as const;
export default function BusinessDetailsCard({point,zoneName,areaName,busy,onClose,onEdit,onVerify}:{point:TerritoryPoint;zoneName?:string;areaName?:string;busy:boolean;onClose:()=>void;onEdit:()=>void;onVerify?:()=>void}){
 const phone=present(point.phone)||present(point.form1?.phone),tel=phoneHref(phone),owner=present(point.owner)||present(point.form1?.owner);
 const quantity=point.monthlyOilRequirement,unit=point.monthlyOilUnit;
 const valid=validGPS(point.lat,point.lng);
 const gpsOk=valid&&!point.gpsReview;
 const capture=present(point.gpsCapturedAt);
 const verifyAllowed=!!onVerify&&point.status==='collected'&&!!point.updatedAt;
 const messageNumber=tel?.slice(4);
 const waNumber=messageNumber?.startsWith('+')?messageNumber.slice(1):messageNumber?.length===10?'91'+messageNumber:undefined;
 return <article className="crm-business-card" aria-label="Business details">
  <header className="crm-business-header"><span className="crm-business-icon"><Icon name="store"/></span><div className="crm-business-title"><span>Business details</span><h3>{point.name||'Unnamed business'}</h3><p>{present(point.category)||'Category unavailable'}</p></div><button type="button" className="secondary crm-close" onClick={onClose} aria-label="Close business details"><Icon name="close"/></button></header>
  <div className="crm-business-body">
   <section className="crm-section"><h4>Business information</h4><dl className="crm-info-grid"><Info label="Contact person" icon="user">{owner||'Unknown'}</Info><Info label="Contact number" icon="phone">{tel?<a href={tel}>{phone}</a>:phone||'Unavailable'}</Info>{messageNumber&&<Info label="Contact actions" wide><div className="lead-contact-actions"><a className="secondary" href={tel!}>Call</a><a className="secondary" href={'sms:'+messageNumber}>Message</a>{waNumber&&<a className="secondary" href={'https://wa.me/'+waNumber} target="_blank" rel="noopener noreferrer">WhatsApp</a>}</div></Info>}<Info label="Address" icon="pin" wide>{present(point.address)||'Unavailable'}</Info><Info label="Purchase method">{present(point.purchaseMethod)||'Unknown'}</Info><Info label="Delivery frequency">{present(point.deliveryFrequency)||'Unknown'}</Info><Info label="Sales potential / month">{amount(point.salesPotential,point.salesPotentialUnit)}</Info><Info label="Sales status">{present(point.salesStatus)||'Unknown'}</Info></dl></section>
   <section className="crm-section"><h4><Icon name="oil"/> Edible oil requirements</h4><dl className="crm-oil-grid"><div><dt>Monthly requirement</dt><dd>{amount(quantity,unit)}</dd></div><div><dt>Current oil brand</dt><dd>{present(point.currentOilBrand)||'Unknown'}</dd></div><div><dt>Required litres / month</dt><dd>{unitAmount(quantity,unit,'litres')}</dd></div><div><dt>Required tins / month</dt><dd>{unitAmount(quantity,unit,'tins')}</dd></div></dl></section>
   <section className="crm-section"><h4><Icon name="pin"/> Location &amp; verification</h4><dl className="crm-info-grid"><Info label="GPS quality"><span className={'crm-status '+(gpsOk?'crm-ok':'crm-review')}>{gpsOk?'Accuracy checks passed':'Review required'}</span></Info><Info label="Business verification"><span className={'crm-status '+(point.verified?'crm-ok':'crm-review')}>{point.verified?'Verified':'Not verified'}</span></Info><Info label="District coverage">{coverage[point.membership]||'Unknown'}</Info><Info label="Assigned zone">{zoneName||'Unassigned'}</Info>{areaName&&<Info label="Local area">{areaName}</Info>}<Info label="Reported accuracy">{numeric(point.gpsAccuracy)?'± '+point.gpsAccuracy.toFixed(1)+' m':'Unknown'}</Info><Info label="Coordinates" wide>{valid?point.lat.toFixed(8)+', '+point.lng.toFixed(8):'Unavailable'}</Info><Info label="Capture timestamp" wide>{capture&&Number.isFinite(Date.parse(capture))?<time dateTime={capture}>{new Date(capture).toISOString().replace('T',' ').replace('Z',' UTC')}</time>:'Unavailable'}</Info></dl>
    {point.gpsReview&&<div className="crm-location-warning" role="status"><Icon name="warning"/><div><strong>Location review required</strong><p>{point.gpsReview}. Existing coordinates unchanged.</p></div></div>}
    {verifyAllowed&&<button type="button" className="secondary crm-verify" disabled={busy||(!point.verified&&point.membership!=='inside')} onClick={onVerify}><Icon name="check"/>{point.verified?'Remove verification':'Verify reviewed business'}</button>}
   </section>
  </div>
  <footer className="crm-business-actions">{valid?<a className="secondary" href={directions(point.lat,point.lng)} target="_blank" rel="noopener noreferrer"><Icon name="pin"/>Google Maps</a>:<button type="button" className="secondary" disabled title="Valid coordinates unavailable"><Icon name="pin"/>Google Maps</button>}<button type="button" onClick={onEdit}><Icon name="edit"/>Edit Business</button></footer>
 </article>
}
