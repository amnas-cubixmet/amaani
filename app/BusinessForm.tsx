'use client';
import {useCallback,useEffect,useId,useRef,useState} from 'react';
import type {FormEvent} from 'react';
import {businessSchema,categories,units,purchaseMethods,frequencies} from '../lib/business';
import type {Business} from '../lib/business';
import type {Point} from '../lib/types';
import {startCapture,accuracyLevel,GPS_LIMITS,validCoordinates,shouldAutoCapture} from '../lib/gps-capture.mjs';
import type {GPSSample} from '../lib/gps-capture.mjs';
import dynamic from 'next/dynamic';
import './gps-capture.css';
import './field-collection.css';
import FieldIcon from './FieldIcon';
const GPSMap=dynamic(()=>import('./GPSPreview'),{ssr:false,loading:()=> <p className="muted">Loading optional map…</p>});
type FieldControl=HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement;
type FieldErrors=Record<string,string>;
const fieldNames=['name','address','owner','phone','category','gps','monthlyOilRequirement','monthlyOilUnit','currentOilBrand','purchaseMethod','deliveryFrequency','salesPotential','salesPotentialUnit','consent'] as const;
const requiredMessages:Record<string,string>={name:'Enter the business name.',address:'Enter the full business address.',owner:'Enter the owner or manager name.',phone:'Enter a valid mobile number.',category:'Select a business category.',consent:'Confirm permission to share business details.'};
function isControl(el:unknown):el is FieldControl{return el instanceof HTMLInputElement||el instanceof HTMLSelectElement||el instanceof HTMLTextAreaElement}
type LocationValue=Pick<Business,'lat'|'lng'|'gpsAccuracy'|'gpsCapturedAt'|'gpsMethod'>;
type Props={initial?:Point;publicForm?:boolean;onSave:(data:Business,consentedAt?:string,gpsRecaptured?:boolean)=>Promise<boolean>;busy?:boolean;serverError?:string};
export default function BusinessForm({initial,publicForm=false,onSave,busy=false,serverError=''}:Props){
 const [gps,G]=useState<LocationValue|null>(()=>initial&&validCoordinates(initial.lat,initial.lng)?{lat:initial.lat,lng:initial.lng,gpsAccuracy:initial.gpsAccuracy,gpsCapturedAt:initial.gpsCapturedAt,gpsMethod:initial.gpsMethod}:null);
 const [sample,setSample]=useState<GPSSample|null>(null),[notice,setNotice]=useState(''),[showMap,setShowMap]=useState(false),[mapNotice,setMapNotice]=useState(''),[recaptured,setRecaptured]=useState(false);
 const cancelRef=useRef<(()=>void)|null>(null);
 useEffect(()=>()=>{cancelRef.current?.();cancelRef.current=null},[]);
 const submitting=useRef(false);
 const errorPrefix=useId();
 const [fieldErrors,setFieldErrors]=useState<FieldErrors>({});
 const fieldProps=(name:string)=>({id:errorPrefix+'-'+name,'aria-invalid':!!fieldErrors[name],'aria-describedby':fieldErrors[name]?errorPrefix+'-'+name+'-error':undefined});
 const fieldError=(name:string)=>fieldErrors[name]?<span id={errorPrefix+'-'+name+'-error'} className="field-input-error">{fieldErrors[name]}</span>:null;
 const [consentEnabled,setConsentEnabled]=useState(true);
 const [locating,L]=useState(false),[error,E]=useState('');
 const [gpsError,setGpsError]=useState('');
 const [permission,setPermission]=useState<PermissionState|'checking'|'unknown'|'unavailable'>('checking');
 const [visible,setVisible]=useState(false);
 const captureAttempted=useRef(false);
 useEffect(()=>{
  let alive=true,sequence=0,status:PermissionStatus|undefined;
  const changed=()=>{if(alive&&status)setPermission(status.state)};
  async function checkPermission(){
   if(!alive)return;
   setVisible(document.visibilityState==='visible');
   const request=++sequence;
   if(!window.isSecureContext||!navigator.geolocation){setPermission('unavailable');return}
   try{
    if(!navigator.permissions?.query)throw new Error('Permission query unsupported');
    const result=await navigator.permissions.query({name:'geolocation'});
    if(!alive||request!==sequence)return;
    status?.removeEventListener('change',changed);status=result;
    status.addEventListener('change',changed);setPermission(status.state);
   }catch{
    if(alive&&request===sequence)setPermission(previous=>previous==='granted'||previous==='denied'?previous:'unknown');
   }
  }
  const refresh=()=>{void checkPermission()};
  refresh();
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',refresh);
  return()=>{alive=false;status?.removeEventListener('change',changed);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh)};
 },[]);
 const locate=useCallback(()=>{
  if(busy||locating||cancelRef.current)return;
  captureAttempted.current=true;
  E('');setGpsError('');setSample(null);setNotice('');setShowMap(false);setMapNotice('');
  const fail=(message:string)=>{cancelRef.current=null;L(false);setGpsError(message);if(message.startsWith('Location permission denied'))setPermission('denied')};
  if(!window.isSecureContext){fail('Location requires HTTPS or localhost. Use HTTPS on mobile devices.');return}
  if(!navigator.geolocation){fail('Device location is unavailable in this browser.');return}
  // Do not overwrite an existing locked location unless an explicit recapture succeeds.
  L(true);
  let ended=false;
  const stop=startCapture(navigator.geolocation,{
   sample:s=>{setPermission('granted');setSample(s);setNotice('')},
   notice:setNotice,
   success:fix=>{ended=true;cancelRef.current=null;G(fix);setRecaptured(true);L(false);setGpsError('');setSample(null)},
   error:message=>{ended=true;fail(message)}
  });
  if(!ended)cancelRef.current=stop;
 },[busy,locating]);
 useEffect(()=>{
  if(shouldAutoCapture({permission,visible,busy,publicForm,hasInitial:!!initial,hasFix:!!gps,attempted:captureAttempted.current||locating||!!cancelRef.current}))locate();
 },[permission,visible,busy,publicForm,initial,gps,locating,locate]);
 function cancelCapture(){
  cancelRef.current?.();cancelRef.current=null;L(false);setSample(null);setNotice('');setGpsError('Capture cancelled. '+(gps?'Previous locked location retained.':'Capture a new location to continue.'));
 }
 const goodCapture=gps?.gpsMethod==='stable-watch-v1'&&typeof gps.gpsAccuracy==='number'&&gps.gpsAccuracy>=0&&gps.gpsAccuracy<=GPS_LIMITS.good&&!!gps.gpsCapturedAt;
 const canSave=!!gps&&(publicForm?(!!initial||goodCapture):(initial?.status!=='pending'||goodCapture));
 useEffect(()=>{
  if(canSave&&!locating)setFieldErrors(previous=>{if(!previous.gps)return previous;const next={...previous};delete next.gps;return next});
 },[canSave,locating]);
 function validate(form:HTMLFormElement){
  const errors:FieldErrors={};
  const d=Object.fromEntries(new FormData(form));
  for(const name of fieldNames){
   const control=form.elements.namedItem(name);
   if(!isControl(control)||!control.willValidate)continue;
   if(control.validity.badInput)errors[name]='Enter a valid number.';
   else if(control.validity.valueMissing||(control.required&&control.type!=='checkbox'&&!control.value.trim()))errors[name]=requiredMessages[name]||'Complete this field.';
   else if(control.validity.rangeUnderflow||control.validity.rangeOverflow)errors[name]='Enter a quantity from 0 to 100,000,000.';
   else if(!control.validity.valid)errors[name]=control.validationMessage||'Check this value.';
  }
  if(locating)errors.gps='GPS capture is in progress. Wait for a stable location or cancel and retry.';
  else if(!gps||!canSave)errors.gps='Capture a stable business location before saving.';
  if(publicForm&&d.consent!=='on')errors.consent=requiredMessages.consent;
  const parsed=businessSchema.safeParse({...d,...gps,salesStatus:initial?.salesStatus||'new',monthlyOilRequirement:d.monthlyOilRequirement===''?null:Number(d.monthlyOilRequirement),salesPotential:d.salesPotential===''?null:Number(d.salesPotential)});
  if(!parsed.success)for(const issue of parsed.error.issues){
   const name=String(issue.path[0]??'');
   const key=['lat','lng','gpsAccuracy','gpsCapturedAt','gpsMethod'].includes(name)?'gps':name;
   if(errors[key])continue;
   if(key==='gps')errors[key]='Capture a valid business location again.';
   else if(key==='phone')errors[key]=requiredMessages.phone;
   else if(key==='monthlyOilRequirement'||key==='salesPotential')errors[key]='Enter a quantity from 0 to 100,000,000.';
   else if(issue.code==='too_big')errors[key]=issue.message;
   else if(requiredMessages[key])errors[key]=requiredMessages[key];
   else errors[key]=issue.message;
  }
  return {errors,parsed};
 }
 function focusFirstError(form:HTMLFormElement,errors:FieldErrors){
  const first=fieldNames.find(name=>errors[name]);
  if(!first)return;
  const node=first==='gps'?form.querySelector<HTMLElement>('[data-gps-validation]'):form.elements.namedItem(first);
  if(!(node instanceof HTMLElement))return;
  const focusTarget=first==='gps'?(node.querySelector<HTMLElement>('.gps-action:not(:disabled)')||node):node;
  // Focus synchronously within the submit gesture for mobile keyboard support.
  focusTarget.focus({preventScroll:true});
  requestAnimationFrame(()=>{if(node.isConnected)node.scrollIntoView({behavior:'auto',block:'center',inline:'nearest'})});
 }
 function revalidateChangedField(e:FormEvent<HTMLFormElement>){
  const control=e.target;
  if(!isControl(control)||!fieldErrors[control.name])return;
  const name=control.name;
  const {errors}=validate(e.currentTarget);
  setFieldErrors(previous=>{const next={...previous};if(errors[name])next[name]=errors[name];else delete next[name];return next});
 }
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();E('');if(busy||submitting.current)return;
  const {errors,parsed}=validate(e.currentTarget);
  setFieldErrors(errors);
  if(Object.keys(errors).length||!parsed.success){focusFirstError(e.currentTarget,errors);return}
  submitting.current=true;
  try{await onSave(parsed.data,publicForm?new Date().toISOString():undefined,recaptured)}finally{submitting.current=false}
 }
 const option=(x:string)=><option key={x} value={x}>{x.charAt(0).toUpperCase()+x.slice(1)}</option>;
 return <form className={'field-business-form'+(publicForm?' public-business-form':'')} noValidate onSubmit={submit} onChange={revalidateChangedField} aria-busy={busy}>
  <section className="field-section" aria-labelledby="field-business-heading">
   <h3 id="field-business-heading"><FieldIcon name="store"/>Business information</h3>
   <div className="field-grid"><label>Business name<input name="name" {...fieldProps('name')} required maxLength={160} defaultValue={initial?.name} placeholder="Registered or trading name" autoComplete="organization"/>{fieldError('name')}</label><label>Full address — Malappuram<textarea name="address" {...fieldProps('address')} required maxLength={500} defaultValue={initial?.address} placeholder="Building, street, locality" autoComplete="street-address"/>{fieldError('address')}</label></div>
  </section>
  <section className="field-section" aria-labelledby="field-contact-heading">
   <h3 id="field-contact-heading"><FieldIcon name="user"/>Contact information</h3>
   <div className="field-grid"><label>Owner / manager<input name="owner" {...fieldProps('owner')} required maxLength={160} defaultValue={initial?.owner||initial?.form1?.owner} placeholder="Decision-maker's name"/>{fieldError('owner')}</label><label>Mobile / WhatsApp<input name="phone" {...fieldProps('phone')} type="tel" inputMode="tel" autoComplete="tel" required maxLength={25} defaultValue={initial?.phone||initial?.form1?.phone} placeholder="Confirmed contact number"/>{fieldError('phone')}</label></div>
  </section>
  <section className="field-section" aria-labelledby="field-category-heading">
   <h3 id="field-category-heading"><FieldIcon name="category" {...fieldProps('category')}/>Business category</h3>
   <label>Category<select name="category" required defaultValue={initial&&categories.includes(initial.category as typeof categories[number])?initial.category:''}><option value="" disabled>Select business category</option>{categories.map(option)}</select>{fieldError('category')}</label>
  </section>
  <section className="gps-box collection-gps gps-precision" data-gps-validation tabIndex={-1} aria-describedby={fieldErrors.gps?errorPrefix+'-gps-error':undefined} aria-labelledby="collection-gps-heading">
   <div className="gps-heading"><svg className="gps-pin" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg><h3 id="collection-gps-heading">GPS location</h3>{gps&&!locating&&<span className="gps-lock">Locked</span>}</div>
   <div className="gps-permission-status" aria-live="polite"><span>Location permission</span><strong className={permission==='granted'?'gps-permission-allowed':permission==='denied'||permission==='unavailable'?'gps-permission-blocked':''}>{permission==='granted'?'Allowed':permission==='denied'?'Blocked':permission==='prompt'?'Not granted':permission==='unavailable'?'Unavailable':permission==='checking'?'Checking…':'Check with browser'}</strong></div>
   {permission==='denied'&&!locating&&<div className="gps-permission-help"><strong>Enable location access</strong><p>If the browser already blocked location, it may not show the permission prompt again. Open this site in Safari or Chrome and allow location in the website permissions. Enable precise location in device settings, return here, then retry.</p><details><summary>How to enable on your device</summary><p><strong>iPhone:</strong> Settings → Privacy &amp; Security → Location Services → Safari Websites (or your browser) → While Using → Precise Location ON. In Safari, use the page menu → Website Settings → Location → Allow or Ask.</p><p><strong>Android:</strong> Settings → Apps → Chrome → Permissions → Location → Allow while using and enable precise location. In Chrome, open the site's permissions and allow location.</p><p><strong>Desktop:</strong> Open the site's permissions beside the address bar and allow location. Check your operating system location settings too.</p></details></div>}
   {publicForm&&!initial&&!gps&&!locating&&permission==='granted'&&!gpsError&&<p className="muted">Automatic capture starts when permission is allowed. Stay at the business premises.</p>}
   {fieldError('gps')}
   <div className="gps-feedback" aria-live="polite" aria-atomic="true">
    {locating?<><p className="muted">{sample?'Improving GPS accuracy…':'Acquiring your current location…'}</p>{sample&&<div className={'gps-live gps-quality-'+accuracyLevel(sample.gpsAccuracy)}><strong>± {sample.gpsAccuracy.toFixed(1)} m</strong><span>{accuracyLevel(sample.gpsAccuracy)} accuracy</span></div>}{notice&&<p className="muted">{notice}</p>}<p className="muted">Stay still at the business premises. Waiting for stable readings (up to 60 seconds).</p></>:!gps?<p className="muted">Capture at the business premises. Allow the browser permission prompt and enable precise location in device settings.</p>:<p className={goodCapture?'gps-success':'gps-failure'}>{goodCapture?(recaptured?'Location captured successfully.':'Saved location retained.'):'Existing location has unverified accuracy. Recapture at the premises to improve it.'}</p>}
    {gpsError&&<p className="gps-failure" role="alert">{gpsError}{gps&&!locating?' The previous locked location has not changed.':''}</p>}
   </div>
   {gps&&!locating&&<div className="gps-readout">
    <div className="gps-live"><strong>{gps.gpsAccuracy!=null?'± '+gps.gpsAccuracy.toFixed(1)+' m':'Unknown accuracy'}</strong>{gps.gpsAccuracy!=null&&<span>{accuracyLevel(gps.gpsAccuracy)} accuracy</span>}</div>
    <dl><div><dt>Latitude</dt><dd>{gps.lat.toFixed(8)}</dd></div><div><dt>Longitude</dt><dd>{gps.lng.toFixed(8)}</dd></div></dl>
    {gps.gpsCapturedAt&&<p className="muted">Captured: {gps.gpsCapturedAt.replace('T',' ').replace('Z',' UTC')}</p>}
    <p className="muted">Reported accuracy is an estimate. If you moved since capture, recapture at the business premises before saving.</p>
    <div className="gps-links"><button type="button" className="secondary" onClick={()=>{if(showMap){setShowMap(false);return}if(!navigator.onLine){setMapNotice('Map tiles are unavailable offline. Your locked coordinates are safe.');return}setMapNotice('');setShowMap(true)}}>{showMap?'Hide map':'Preview map'}</button><a className="secondary" target="_blank" rel="noopener noreferrer" href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(gps.lat+','+gps.lng)}>Open in Google Maps</a></div>
    {mapNotice&&<p className="muted" role="status">{mapNotice}</p>}
    {showMap&&<GPSMap key={gps.lat+':'+gps.lng+':'+gps.gpsCapturedAt} lat={gps.lat} lng={gps.lng} accuracy={gps.gpsAccuracy}/>}
   </div>}
   <div className="gps-actions"><button type="button" className={gps?'secondary gps-action':'gps-action'} disabled={busy||locating} onClick={locate}>{locating?<><span className="gps-spinner" aria-hidden="true"/>Capturing location…</>:permission==='denied'?'Retry permission & capture':gps?'Recapture location':permission==='prompt'||permission==='unknown'?'Allow location & capture':gpsError?'Retry GPS capture':'Capture current GPS'}</button>{locating&&<button type="button" className="secondary" onClick={cancelCapture}>Cancel</button>}</div>
  </section>
  <section className="field-section" aria-labelledby="field-oil-heading"><h3 id="field-oil-heading"><FieldIcon name="oil"/>Edible oil requirements</h3><div className="field-grid">
  <div className="fields quantity-fields field-wide"><label>Monthly oil requirement<input name="monthlyOilRequirement" {...fieldProps('monthlyOilRequirement')} type="number" inputMode="decimal" min="0" max="100000000" step="any" defaultValue={initial?.monthlyOilRequirement??''} placeholder="Quantity (if known)"/>{fieldError('monthlyOilRequirement')}</label><label>Unit<select name="monthlyOilUnit" {...fieldProps('monthlyOilUnit')} defaultValue={initial?.monthlyOilUnit||'litres'}>{units.map(option)}</select>{fieldError('monthlyOilUnit')}</label></div>
  <label>Current oil brand<input name="currentOilBrand" {...fieldProps('currentOilBrand')} maxLength={160} defaultValue={initial?.currentOilBrand} placeholder="Competitor brand, if known"/>{fieldError('currentOilBrand')}</label>
  <label>Purchase method<select name="purchaseMethod" {...fieldProps('purchaseMethod')} defaultValue={initial?.purchaseMethod||'unknown'}>{purchaseMethods.map(option)}</select>{fieldError('purchaseMethod')}</label>
  <label>Delivery frequency<select name="deliveryFrequency" {...fieldProps('deliveryFrequency')} defaultValue={initial?.deliveryFrequency||'unknown'}>{frequencies.map(option)}</select>{fieldError('deliveryFrequency')}</label>
  <div className="fields quantity-fields field-wide"><label>Sales potential / month<input name="salesPotential" {...fieldProps('salesPotential')} type="number" inputMode="decimal" min="0" max="100000000" step="any" defaultValue={initial?.salesPotential??''} placeholder="Estimated quantity"/>{fieldError('salesPotential')}</label><label>Unit<select name="salesPotentialUnit" {...fieldProps('salesPotentialUnit')} defaultValue={initial?.salesPotentialUnit||'litres'}>{units.map(option)}</select>{fieldError('salesPotentialUnit')}</label></div>

  </div></section>
  {publicForm&&<section className="field-section" aria-labelledby="field-consent-heading"><h3 id="field-consent-heading"><FieldIcon name="shield"/>Consent and permissions</h3><label className="collection-consent"><span>I confirm permission to share these business details and location with AMAANI.</span><span className="consent-control"><input type="checkbox" name="consent" {...fieldProps('consent')} role="switch" required checked={consentEnabled} disabled={busy} onChange={e=>setConsentEnabled(e.target.checked)}/><span className="consent-state-label" aria-hidden="true"><span className="consent-on">ON</span><span className="consent-off">OFF</span></span></span></label>{fieldError('consent')}</section>}
  <div className="field-save">
   {Object.keys(fieldErrors).length>0&&<p className="field-validation-summary" role="alert">Check {Object.keys(fieldErrors).length} highlighted {Object.keys(fieldErrors).length===1?'field':'fields'} before saving.</p>}
   {(error||serverError)&&<p role="alert" className="error">{error||serverError}</p>}
   {!canSave&&<p className="field-save-hint">Capture a valid business location before saving.</p>}
   {publicForm&&!consentEnabled&&<p className="field-save-hint">Confirm permission before saving.</p>}
   {publicForm&&<p className="field-save-hint">Saving confirms the permission above. Offline submissions are stored on this device until synchronized.</p>}
   <button type="submit" disabled={busy}><FieldIcon name="save"/>{busy?'Saving…':'Save Business Details'}</button>
  </div>
 </form>
}
