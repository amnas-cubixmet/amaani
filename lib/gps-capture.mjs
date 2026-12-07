// Browser-reported accuracy is an estimate, not proof of physical presence.
export const GPS_LIMITS=Object.freeze({excellent:10,good:20,low:50,timeout:60000,freshness:10000,goodWait:12000,stableMs:1000});
export const GPS_OPTIONS=Object.freeze({enableHighAccuracy:true,maximumAge:0,timeout:GPS_LIMITS.timeout});
export function accuracyLevel(a,limits=GPS_LIMITS){return !Number.isFinite(a)||a<0?'unknown':a<=limits.excellent?'excellent':a<=limits.good?'good':a<=limits.low?'low':'poor'}
export function validCoordinates(lat,lng){return Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180&&!(lat===0&&lng===0)}
export function metres(a,b){const r=Math.PI/180,h=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lng-a.lng)*r/2)**2;return 12742000*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))))}
export function reading(position,started,now,limits=GPS_LIMITS){
 const {latitude:lat,longitude:lng,accuracy:gpsAccuracy}=position.coords,t=position.timestamp;
 if(!validCoordinates(lat,lng)||!Number.isFinite(gpsAccuracy)||gpsAccuracy<0||!Number.isFinite(t)||t<started||t>now+1000||now-t>limits.freshness)return null;
 return {lat,lng,gpsAccuracy,gpsCapturedAt:new Date(t).toISOString(),gpsMethod:'stable-watch-v1',time:t};
}
export function selectFix(samples,started,now,limits=GPS_LIMITS){
 const recent=samples.filter(s=>s.time>=started&&now-s.time<=limits.freshness&&s.time<=now+1000);
 const last=recent.at(-1);if(!last||last.gpsAccuracy>limits.good)return null;
 // Require consecutive fresh readings, not an isolated lucky fix or a stale best reading.
 const earlier=recent.slice(0,-1).reverse().find(s=>last.time-s.time>=limits.stableMs);
 if(!earlier)return null;
 const stable=recent.filter(s=>s.time>=earlier.time);
 if(stable.some(s=>s.gpsAccuracy>limits.good||metres(s,last)>Math.max(10,Math.min(limits.good,s.gpsAccuracy+last.gpsAccuracy))))return null;
 const best=stable.reduce((a,b)=>b.gpsAccuracy<=a.gpsAccuracy?b:a);
 if(best.gpsAccuracy>limits.excellent&&now-started<limits.goodWait)return null;
 const {time,...fix}=best;return fix;
}
export function startCapture(geo,callbacks,limits=GPS_LIMITS,clock={now:()=>Date.now(),set:(fn,ms)=>setTimeout(fn,ms),clear:id=>clearTimeout(id)}){
 const started=clock.now();let stopped=false,id,timer,samples=[],lastAccuracy=null;
 const stop=()=>{if(stopped)return;stopped=true;if(id!==undefined)geo.clearWatch(id);if(timer!==undefined)clock.clear(timer)};
 const fail=message=>{if(stopped)return;stop();callbacks.error(message)};
 timer=clock.set(()=>fail(lastAccuracy!==null&&lastAccuracy>limits.good?'Location accuracy is low. Move to an open area and try again. Please enable precise location in your device settings.':'Location request timed out before a stable fix. Stay still in an open area and retry.'),limits.timeout);
 try{
  id=geo.watchPosition(p=>{
   if(stopped)return;
   const now=clock.now(),s=reading(p,started,now,limits);if(!s)return;
   lastAccuracy=s.gpsAccuracy;callbacks.sample(s);
   const last=samples.at(-1);if(last&&s.time<=last.time)return;
   // Keep a bounded recent history; ignore duplicate timestamps.
   samples=[...samples,s].slice(-12);
   const fix=selectFix(samples,started,now,limits);
   if(fix){stop();callbacks.success(fix)}
  },e=>{
   if(stopped)return;
   if(e.code===1)fail('Location permission denied. Allow location access and enable precise location in your device and browser settings, then retry.');
   else if(e.code===2)callbacks.notice('Location unavailable. Enable device location and move to an open area.');
   else if(e.code===3)fail('Location request timed out. Move to an open area and retry.');
   else fail('Unable to capture location. Please retry.');
  },{...GPS_OPTIONS,timeout:limits.timeout});
  if(stopped&&id!==undefined)geo.clearWatch(id);
 }catch{fail('Unable to start location capture. Check browser permissions and retry.')}
 return stop;
}
export function gpsReview(record){
 if(!validCoordinates(record.lat,record.lng))return 'Invalid coordinates';
 const g=record.geo;if(g!==undefined&&(!g||g.type!=='Point'||!Array.isArray(g.coordinates)||g.coordinates.length!==2||g.coordinates[0]!==record.lng||g.coordinates[1]!==record.lat))return 'GeoJSON coordinate mismatch';
 if(record.gps&&(record.gps.lat!==record.lat||record.gps.lng!==record.lng))return 'Stored GPS coordinate mismatch';
 if(record.gpsMethod!=='stable-watch-v1'||!Number.isFinite(record.gpsAccuracy)||record.gpsAccuracy<0||typeof record.gpsCapturedAt!=='string'||!Number.isFinite(Date.parse(record.gpsCapturedAt)))return 'Legacy / unverified GPS';
 if(record.gpsAccuracy>GPS_LIMITS.good)return 'Low GPS accuracy';
 return null;
}

// Automatic capture is one-shot, only for a new public record with existing permission.
export function shouldAutoCapture({permission,visible,busy,publicForm,hasInitial,hasFix,attempted}){return permission==='granted'&&visible&&!busy&&publicForm&&!hasInitial&&!hasFix&&!attempted}
