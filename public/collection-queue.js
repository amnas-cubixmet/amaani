// Shared by the collection client and its service worker. No dependencies.
const DB='amaani-collection-v1', STORE='outbox', KEYS='keys';
const LEASE=45000;
function open(){
 return new Promise((resolve,reject)=>{
  const r=indexedDB.open(DB,1);
  r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains(STORE))d.createObjectStore(STORE,{keyPath:'id'});if(!d.objectStoreNames.contains(KEYS))d.createObjectStore(KEYS)};
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('Local storage is busy. Close other AMAANI tabs and retry.'));
 });
}
async function transact(store,mode,work){
 const d=await open();
 return new Promise((resolve,reject)=>{
  const t=d.transaction(store,mode),s=t.objectStore(store);let value,reason;
  const fail=e=>{reason=e;try{t.abort()}catch{}};
  t.oncomplete=()=>{d.close();resolve(value)};
  t.onabort=t.onerror=()=>{d.close();reject(reason||t.error||new Error('Local storage operation failed'))};
  try{work(s,v=>{value=v},fail)}catch(e){fail(e)}
 });
}
const get=(store,id)=>transact(store,'readonly',(s,done)=>{const r=s.get(id);r.onsuccess=()=>done(r.result)});
async function key(){
 const saved=await get(KEYS,'device');if(saved)return saved;
 const fresh=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 return transact(KEYS,'readwrite',(s,done)=>{const r=s.get('device');r.onsuccess=()=>{if(r.result)done(r.result);else{s.add(fresh,'device');done(fresh)}}});
}
async function seal(payload,id,revision){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(id+':'+revision)},await key(),new TextEncoder().encode(JSON.stringify(payload)));
 return {iv,ciphertext};
}
export async function readPayload(row){
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:row.iv,additionalData:new TextEncoder().encode(row.id+':'+row.revision)},await key(),row.ciphertext);
 return JSON.parse(new TextDecoder().decode(data));
}
export function listRecords(){
 return transact(STORE,'readonly',(s,done)=>{const r=s.getAll();r.onsuccess=()=>done(r.result.sort((a,b)=>a.createdAt-b.createdAt))});
}
export async function saveRecord(values,consentedAt,edit){
 if(!consentedAt)throw new Error('Explicit consent is required.');
 const id=edit?.id||crypto.randomUUID(),revision=edit?edit.revision+1:1;
 const encrypted=await seal({...values,consent:true,consentedAt},id,revision);
 await transact(STORE,'readwrite',(s,done,fail)=>{
  const r=s.get(id);r.onsuccess=()=>{
   const old=r.result;
   if(edit&&(!old||old.revision!==edit.revision||old.attempts!==0||old.lease)){fail(new Error('This record has changed or synchronization has started. Your form has not been discarded.'));return}
   if(!edit&&old){fail(new Error('Record ID collision. Retry.'));return}
   s.put({id,revision,...encrypted,createdAt:old?.createdAt||Date.now(),attempts:0,nextAt:0,lease:null,blocked:false,error:''});done(id);
  };
 });
 return id;
}
export async function getEditable(id){
 const row=await get(STORE,id);
 if(!row||row.attempts!==0||row.lease)throw new Error('This record is already being synchronized or has been sent. It cannot be edited here.');
 return {id,revision:row.revision,values:await readPayload(row)};
}
async function claim(excluded){
 return transact(STORE,'readwrite',(s,done)=>{
  const r=s.openCursor();r.onsuccess=()=>{
   const c=r.result;if(!c){done(null);return}
   const row=c.value,now=Date.now();
   if(excluded.has(row.id)||row.blocked||(row.lease&&row.lease.until>now)||row.nextAt>now){c.continue();return}
   const updated={...row,attempts:row.attempts+1,lease:{token:crypto.randomUUID(),until:now+LEASE}};
   c.update(updated);done(updated);
  };
 });
}
async function finish(row,ack,error,blocked){
 return transact(STORE,'readwrite',(s,done)=>{
  const r=s.get(row.id);r.onsuccess=()=>{
   const current=r.result;
   if(!current||current.revision!==row.revision||current.lease?.token!==row.lease.token){done(false);return}
   if(ack)s.delete(row.id);
   else s.put({...current,lease:null,blocked,error,nextAt:Date.now()+Math.min(300000,2000*2**Math.min(current.attempts-1,8))});
   done(true);
  };
 });
}
export async function syncRecords(force=false){
 // One attempt per row in a run, even with manual retry enabled.
 const seen=new Set();let synced=0,failed=0;
 while(true){
  // Manual retry advances due dates once before starting, not on every claim.
  if(force){await transact(STORE,'readwrite',(s,done)=>{const r=s.openCursor();r.onsuccess=()=>{const c=r.result;if(!c){done(null);return}if(!c.value.blocked&&!c.value.lease)c.update({...c.value,nextAt:0});c.continue()}});force=false}
  const row=await claim(seen);if(!row)break;
  seen.add(row.id);
  let ack=false,blocked=false,error='';
  try{
   const payload=await readPayload(row);
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
   try{
    const res=await fetch('/api/collection',{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,clientSubmissionId:row.id,submissionVersion:row.revision}),signal:controller.signal});
    if(res.ok){const j=await res.json();ack=j.ok===true&&j.clientSubmissionId===row.id&&j.submissionVersion===row.revision;if(!ack)error='Missing matching server acknowledgement';}
    else{blocked=[400,401,403,409,413,415,422].includes(res.status);error=blocked?'Server rejected the record ('+res.status+'). Contact an administrator.':'Temporary server error ('+res.status+'). Retrying.'}
   }finally{clearTimeout(timer)}
  }catch{error='Connection or local record error. Retrying.'}
  const changed=await finish(row,ack,error,blocked);if(changed){if(ack)synced++;else failed++}
 }
 return {synced,failed};
}
