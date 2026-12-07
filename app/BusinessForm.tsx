'use client';
import {useRef,useState} from 'react';
import type {FormEvent} from 'react';
import {businessSchema,categories,units,purchaseMethods,frequencies,salesStatuses} from '../lib/business';
import type {Business} from '../lib/business';
import type {Point} from '../lib/types';
type Props={initial?:Point;publicForm?:boolean;onSave:(data:Business,consentedAt?:string)=>Promise<boolean>;busy?:boolean;serverError?:string};
export default function BusinessForm({initial,publicForm=false,onSave,busy=false,serverError=''}:Props){
 const [gps,G]=useState<{lat:number;lng:number}|null>(initial?{lat:initial.lat,lng:initial.lng}:null);
 const submitting=useRef(false);
 const [consentEnabled,setConsentEnabled]=useState(true);
 const [locating,L]=useState(false),[error,E]=useState('');
 const [gpsError,setGpsError]=useState('');
 function locate(){
  if(busy||locating)return;
  E('');setGpsError('');
  const fail=(message:string)=>{L(false);if(publicForm)setGpsError(message);else E(message)};
  if(publicForm)G(null);
  if(!window.isSecureContext){fail('Location requires a secure connection (HTTPS or localhost).');return}
  if(!navigator.geolocation){fail('GPS is unavailable on this browser. Try a supported device.');return}
  L(true);
  navigator.geolocation.getCurrentPosition(p=>{
   G({lat:p.coords.latitude,lng:p.coords.longitude});L(false);
  },e=>{
   fail(e.code===1?'Location permission denied. Allow location access in your browser settings, then retry.':e.code===2?'Location unavailable. Turn on device location and retry.':e.code===3?'Location request timed out. Move to an open area and retry.':'Unable to capture location. Please retry.');
  },{enableHighAccuracy:true,timeout:15000,maximumAge:0});
 }
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();E('');if(busy||submitting.current||locating)return;if(!gps){E('Capture the business location first.');return}
  const d=Object.fromEntries(new FormData(e.currentTarget));
  if(publicForm&&(!consentEnabled||d.consent!=='on')){E('Permission is required.');return}
  const parsed=businessSchema.safeParse({...d,...gps,...(publicForm?{salesStatus:initial?.salesStatus||'new'}:{}),monthlyOilRequirement:d.monthlyOilRequirement===''?null:Number(d.monthlyOilRequirement),salesPotential:d.salesPotential===''?null:Number(d.salesPotential)});
  if(!parsed.success){E(parsed.error.issues.map(i=>i.path.join(' ')+': '+i.message).join('; '));return}
  submitting.current=true;
  try{await onSave(parsed.data,publicForm?new Date().toISOString():undefined)}finally{submitting.current=false}
 }
 const option=(x:string)=><option key={x} value={x}>{x.charAt(0).toUpperCase()+x.slice(1)}</option>;
 return <form className={publicForm?'public-business-form':undefined} onSubmit={submit} aria-busy={busy}>
  <h3>Business details</h3>
  <label>Business name<input name="name" required maxLength={160} defaultValue={initial?.name} placeholder="Registered or trading name"/></label>
  <label>Owner / manager<input name="owner" required maxLength={160} defaultValue={initial?.owner||initial?.form1?.owner} placeholder="Decision-maker's name"/></label>
  <label>Mobile / WhatsApp<input name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={25} defaultValue={initial?.phone||initial?.form1?.phone} placeholder="Confirmed contact number"/></label>
  <label>Category<select name="category" required defaultValue={initial&&categories.includes(initial.category as typeof categories[number])?initial.category:''}><option value="" disabled>Select business category</option>{categories.map(option)}</select></label>
  <label>Full address — Malappuram<textarea name="address" required maxLength={500} defaultValue={initial?.address} placeholder="Building, street, locality"/></label>
  {publicForm?<section className="gps-box collection-gps" aria-labelledby="collection-gps-heading">
   <div className="gps-heading"><svg className="gps-pin" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg><h3 id="collection-gps-heading">GPS location</h3></div>
   <div className="gps-feedback" aria-live="polite" aria-atomic="true">
    {gpsError?<p className="gps-failure" role="alert">{gpsError}</p>:locating?<p className="muted">Finding your current location…</p>:gps?<div className="gps-captured"><span className="gps-success"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>Location captured</span><p className="gps-coordinates">{gps.lat.toFixed(6)}, {gps.lng.toFixed(6)}</p></div>:<p className="muted">Capture your location at the business premises.</p>}
   </div>
   <button type="button" className={gps?'secondary gps-action':'gps-action'} disabled={busy||locating} onClick={locate}>{locating?<span className="gps-spinner" aria-hidden="true"/>:null}{locating?'Capturing location…':gpsError?'Retry GPS capture':gps?'Refresh location':'Capture current GPS'}</button>
  </section>:<section className="gps-box"><h3>GPS location</h3><p className="muted">Capture at the business premises. Location permission is required.</p><button type="button" className="secondary" disabled={busy||locating} onClick={locate}>{locating?'Finding location…':gps?'Refresh GPS location':'Capture current GPS'}</button>{gps&&<p className="muted" role="status">{gps.lat.toFixed(6)}, {gps.lng.toFixed(6)} · Location set</p>}</section>}
  <h3>Edible oil requirements</h3>
  <div className="fields quantity-fields"><label>Monthly oil requirement<input name="monthlyOilRequirement" type="number" inputMode="decimal" min="0" max="100000000" step="any" defaultValue={initial?.monthlyOilRequirement??''} placeholder="Quantity (if known)"/></label><label>Unit<select name="monthlyOilUnit" defaultValue={initial?.monthlyOilUnit||'litres'}>{units.map(option)}</select></label></div>
  <label>Current oil brand<input name="currentOilBrand" maxLength={160} defaultValue={initial?.currentOilBrand} placeholder="Competitor brand, if known"/></label>
  <label>Purchase method<select name="purchaseMethod" defaultValue={initial?.purchaseMethod||'unknown'}>{purchaseMethods.map(option)}</select></label>
  <label>Delivery frequency<select name="deliveryFrequency" defaultValue={initial?.deliveryFrequency||'unknown'}>{frequencies.map(option)}</select></label>
  <div className="fields quantity-fields"><label>Sales potential / month<input name="salesPotential" type="number" inputMode="decimal" min="0" max="100000000" step="any" defaultValue={initial?.salesPotential??''} placeholder="Estimated quantity"/></label><label>Unit<select name="salesPotentialUnit" defaultValue={initial?.salesPotentialUnit||'litres'}>{units.map(option)}</select></label></div>
  {!publicForm&&<label>Status<select name="salesStatus" defaultValue={initial?.salesStatus||'new'}>{salesStatuses.map(option)}</select></label>}
  {publicForm&&<label className="collection-consent"><span>I confirm permission to share these business details and location with AMAANI.</span><span className="consent-control"><input type="checkbox" name="consent" role="switch" required checked={consentEnabled} disabled={busy} onChange={e=>setConsentEnabled(e.target.checked)}/><span className="consent-state-label" aria-hidden="true"><span className="consent-on">ON</span><span className="consent-off">OFF</span></span></span></label>}
  {(error||serverError)&&<p role="alert" className="error">{error||serverError}</p>}
  <button type="submit" disabled={busy||locating||!gps||(publicForm&&!consentEnabled)}>{busy?'Saving…':publicForm?(initial?'Confirm consent & save':'Confirm consent & submit'):initial?'Save business details':'Submit business details'}</button>
 </form>
}
