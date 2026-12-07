'use client';
import {useRef,useState} from 'react';
import type {FormEvent} from 'react';
import {businessSchema,categories,units,purchaseMethods,frequencies,salesStatuses} from '../lib/business';
import type {Business} from '../lib/business';
import type {Point} from '../lib/types';
type Props={initial?:Point;publicForm?:boolean;onSave:(data:Business)=>Promise<boolean>;busy?:boolean;serverError?:string};
export default function BusinessForm({initial,publicForm=false,onSave,busy=false,serverError=''}:Props){
 const [gps,G]=useState<{lat:number;lng:number}|null>(initial?{lat:initial.lat,lng:initial.lng}:null);
 const submitting=useRef(false);
 const [locating,L]=useState(false),[error,E]=useState('');
 function locate(){E('');if(!navigator.geolocation){E('GPS is unavailable on this browser.');return}L(true);navigator.geolocation.getCurrentPosition(p=>{G({lat:p.coords.latitude,lng:p.coords.longitude});L(false)},e=>{E('GPS: '+e.message);L(false)},{enableHighAccuracy:true,timeout:15000,maximumAge:0})}
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();E('');if(busy||submitting.current||locating)return;if(!gps){E('Capture the business location first.');return}
  const d=Object.fromEntries(new FormData(e.currentTarget));
  if(publicForm&&d.consent!=='on'){E('Permission is required.');return}
  const parsed=businessSchema.safeParse({...d,...gps,monthlyOilRequirement:d.monthlyOilRequirement===''?null:Number(d.monthlyOilRequirement),salesPotential:d.salesPotential===''?null:Number(d.salesPotential)});
  if(!parsed.success){E(parsed.error.issues.map(i=>i.path.join(' ')+': '+i.message).join('; '));return}
  submitting.current=true;
  try{await onSave(parsed.data)}finally{submitting.current=false}
 }
 const option=(x:string)=><option key={x} value={x}>{x.charAt(0).toUpperCase()+x.slice(1)}</option>;
 return <form className={publicForm?'public-business-form':undefined} onSubmit={submit} aria-busy={busy}>
  <h3>Business details</h3>
  <label>Business name<input name="name" required maxLength={160} defaultValue={initial?.name} placeholder="Registered or trading name"/></label>
  <label>Owner / manager<input name="owner" required maxLength={160} defaultValue={initial?.owner||initial?.form1?.owner} placeholder="Decision-maker's name"/></label>
  <label>Mobile / WhatsApp<input name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={25} defaultValue={initial?.phone||initial?.form1?.phone} placeholder="Confirmed contact number"/></label>
  <label>Category<select name="category" required defaultValue={initial&&categories.includes(initial.category as typeof categories[number])?initial.category:''}><option value="" disabled>Select business category</option>{categories.map(option)}</select></label>
  <label>Full address — Malappuram<textarea name="address" required maxLength={500} defaultValue={initial?.address} placeholder="Building, street, locality"/></label>
  <section className="gps-box"><h3>GPS location</h3><p className="muted">Capture at the business premises. Location permission is required.</p><button type="button" className="secondary" disabled={busy||locating} onClick={locate}>{locating?'Finding location…':gps?'Refresh GPS location':'Capture current GPS'}</button>{gps&&<p className="muted" role="status">{gps.lat.toFixed(6)}, {gps.lng.toFixed(6)} · Location set</p>}</section>
  <h3>Edible oil requirements</h3>
  <div className="fields quantity-fields"><label>Monthly oil requirement<input name="monthlyOilRequirement" type="number" inputMode="decimal" min="0" max="100000000" step="any" defaultValue={initial?.monthlyOilRequirement??''} placeholder="Quantity (if known)"/></label><label>Unit<select name="monthlyOilUnit" defaultValue={initial?.monthlyOilUnit||'litres'}>{units.map(option)}</select></label></div>
  <label>Current oil brand<input name="currentOilBrand" maxLength={160} defaultValue={initial?.currentOilBrand} placeholder="Competitor brand, if known"/></label>
  <label>Purchase method<select name="purchaseMethod" defaultValue={initial?.purchaseMethod||'unknown'}>{purchaseMethods.map(option)}</select></label>
  <label>Delivery frequency<select name="deliveryFrequency" defaultValue={initial?.deliveryFrequency||'unknown'}>{frequencies.map(option)}</select></label>
  <div className="fields quantity-fields"><label>Sales potential / month<input name="salesPotential" type="number" inputMode="decimal" min="0" max="100000000" step="any" defaultValue={initial?.salesPotential??''} placeholder="Estimated quantity"/></label><label>Unit<select name="salesPotentialUnit" defaultValue={initial?.salesPotentialUnit||'litres'}>{units.map(option)}</select></label></div>
  <label>Status<select name="salesStatus" defaultValue={initial?.salesStatus||'new'}>{salesStatuses.map(option)}</select></label>
  {publicForm&&<label className="consent-label"><input type="checkbox" name="consent" required/>I confirm permission to share these business details and location with AMAANI.</label>}
  {(error||serverError)&&<p role="alert" className="error">{error||serverError}</p>}
  <button type="submit" disabled={busy||locating||!gps}>{busy?'Saving…':initial?'Save business details':'Submit business details'}</button>
 </form>
}
