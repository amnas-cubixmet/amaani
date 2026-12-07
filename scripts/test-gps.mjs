import assert from 'node:assert/strict';
import {GPS_LIMITS,GPS_OPTIONS,accuracyLevel,reading,selectFix,startCapture,gpsReview,shouldAutoCapture} from '../lib/gps-capture.mjs';
let passed=0;function check(condition,label){assert.ok(condition,label);passed++;console.log('PASS '+label)}
const t=1700000000000,lat=11.051234567891,lng=76.071234567891;
const p=(accuracy,time=t+2000,x=lat,y=lng)=>({coords:{latitude:x,longitude:y,accuracy},timestamp:time});
const sample=(a,time,x=lat,y=lng)=>reading(p(a,time,x,y),t,time);
check(JSON.stringify(GPS_OPTIONS)===JSON.stringify({enableHighAccuracy:true,maximumAge:0,timeout:60000}),'requested browser options');
check([0,10,10.1,20,20.1,50,50.1].map(accuracyLevelSafe).join(',')==='excellent,excellent,good,good,low,low,poor','accuracy boundaries');
function accuracyLevelSafe(a){return accuracyLevel(a)}
check(!reading(p(5,t-1),t,t+2000),'reject pre-capture timestamp');
check(!reading(p(5,t+1),t,t+20000),'reject stale position');
check(!reading(p(5,t+1,0,0),t,t+1),'reject zero coordinates');
check(!selectFix([sample(5,t+2000)],t,t+2000),'never accept first fix');
check(!selectFix([sample(80,t+1000),sample(5,t+2000)],t,t+2000),'reject unstable quality');
check(!selectFix([sample(5,t+1000),sample(5,t+2000,lat+.001)],t,t+2000),'reject moving / inconsistent fix');
check(!selectFix([sample(15,t+1000),sample(18,t+2000)],t,t+2000),'wait for good accuracy improvement');
const good=selectFix([sample(15,t+12000),sample(18,t+14000)],t,t+14000);
check(good?.gpsAccuracy===15,'stable good fix after wait');
const exact=selectFix([sample(8,t+1000),sample(5,t+2000)],t,t+2000);
check(exact?.lat===lat&&exact?.lng===lng&&exact.gpsAccuracy===5,'preserve full precision');
check(JSON.parse(JSON.stringify(exact)).lng===lng,'offline JSON roundtrip');
check(!gpsReview({...exact,geo:{type:'Point',coordinates:[lng,lat]}}),'correct GeoJSON order');
check(gpsReview({...exact,geo:{type:'Point',coordinates:[lat,lng]}})==='GeoJSON coordinate mismatch','flag swapped GeoJSON');
check(gpsReview({lat,lng})==='Legacy / unverified GPS','flag historical records');
check(gpsReview({...exact,gpsAccuracy:55})==='Low GPS accuracy','flag low accuracy');
function harness(){let now=t,success,error,timer,cleared=0,result=null,problem='',options;const geo={watchPosition(s,e,o){success=s;error=e;options=o;return 7},clearWatch(id){assert.equal(id,7);cleared++}};const stop=startCapture(geo,{sample:()=>{},notice:()=>{},success:v=>result=v,error:e=>problem=e},GPS_LIMITS,{now:()=>now,set:f=>{timer=f;return 1},clear:()=>{}});return {stop,send:(a,ms,x=lat,y=lng)=>{now=t+ms;success(p(a,now,x,y))},deny:()=>error({code:1}),expire:()=>timer(),get result(){return result},get problem(){return problem},get cleared(){return cleared},options}}
const h=harness();h.send(100,1000);h.send(8,2000);check(!h.result,'poor then first excellent not accepted');h.send(7,4000);const locked=h.result;h.send(1,5000,lat+.01);check(locked===h.result&&h.cleared===1,'watch stops and locked location survives movement');
const c=harness();c.stop();c.send(4,1000);c.send(4,3000);check(!c.result&&c.cleared===1,'cancel ignores late callbacks');
const d=harness();d.deny();check(d.problem.includes('permission denied')&&d.cleared===1,'permission denial stops watch');
const e=harness();e.send(65,2000);e.expire();check(e.problem.includes('accuracy is low')&&e.cleared===1&&!e.result,'poor accuracy timeout');
const n=harness();n.send(8,1000,lat+.02);n.send(7,3000,lat+.02);check(n.result.lat!==locked.lat,'new business independent capture');
check(selectFix([sample(6,t+1000),sample(7,t+1500),sample(5,t+2100)],t,t+2100)?.gpsAccuracy===5,'fast successive readings still converge');
check(!selectFix([sample(6,t+1000),sample(70,t+1500),sample(5,t+2100)],t,t+2100),'intervening poor fix prevents lock');
const auto={permission:'granted',visible:true,busy:false,publicForm:true,hasInitial:false,hasFix:false,attempted:false};
check(shouldAutoCapture(auto),'auto start for fresh public form with permission');
for(const [patch,label] of [[{permission:'prompt'},'no automatic prompt'],[{permission:'denied'},'no automatic retry after denial'],[{permission:'unknown'},'unsupported permission query uses manual capture'],[{visible:false},'no background capture'],[{busy:true},'wait for form readiness'],[{publicForm:false},'no automatic admin capture'],[{hasInitial:true},'preserve existing record'],[{hasFix:true},'preserve locked coordinates'],[{attempted:true},'no repeated capture after cancel or failure']])check(!shouldAutoCapture({...auto,...patch}),label);
console.log(passed+' GPS assertions passed');
