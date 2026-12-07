import {NextRequest,NextResponse} from 'next/server';
import {ObjectId,MongoServerError} from 'mongodb';
import {z} from 'zod';
import {db} from '../../../lib/db';
import {verify,accounts,adminEmail} from '../../../lib/auth';
import {gpsReview} from '../../../lib/gps-capture.mjs';
import {locator,validatePartition,coverageState} from '../../../lib/territory-geo.mjs';
import type {Dataset,Zone} from '../../../lib/territory-geo.mjs';
import raw from '../../../data/malappuram.json';
export const runtime='nodejs';
const dataset=raw as unknown as Dataset;
const locate=locator(dataset);
const ids=dataset.localBodies.features.map(f=>f.properties.id);
const defaults:Zone[]=dataset.localBodies.features.map(f=>({id:'local:'+f.properties.id,name:f.properties.name,members:[f.properties.id],target:null,staff:null}));
const zoneSchema=z.object({id:z.string().regex(/^[a-zA-Z0-9:_-]{1,80}$/),name:z.string().trim().min(1).max(100),members:z.array(z.string()).min(1).max(106),target:z.number().int().positive().max(1000000).nullable(),staff:z.string().max(160).nullable()});
type Config={_id:string;version:number;zones:Zone[]};
const send=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
function admin(req:NextRequest){const s=verify(req.cookies.get('amaani_session')?.value);return s?.role==='admin'?s:null}
const staffList=()=>Object.keys(accounts()).filter(x=>x!==adminEmail());
export async function GET(req:NextRequest){
 if(!admin(req))return send({error:'Administrator access required'},403);
 try{
  const d=await db(),config=await d.collection<Config>('territory_config').findOne({_id:'malappuram'});
  const zones=config?.zones||defaults;
  if(!validatePartition(zones,ids))return send({error:'Invalid stored territory partition; contact administrator'},409);
  const rows=await d.collection('locations').find({},{projection:{name:1,category:1,address:1,lat:1,lng:1,geo:1,gps:1,gpsAccuracy:1,gpsCapturedAt:1,gpsMethod:1,status:1,phone:1,owner:1,'form1.phone':1,'form1.owner':1,monthlyOilRequirement:1,monthlyOilUnit:1,currentOilBrand:1,purchaseMethod:1,deliveryFrequency:1,salesPotential:1,salesPotentialUnit:1,salesStatus:1,updatedAt:1,createdAt:1,coverageVerifiedAt:1,coverageVerifiedBy:1,collectedBy:1,clientSubmissionId:1},readConcern:{level:'majority'}}).limit(20001).toArray();
  if(rows.length>20000)return send({error:'Coverage dataset exceeds 20,000 records. Server pagination is required before reporting complete analytics.'},503);
  const zoneFor=new Map(zones.flatMap(z=>z.members.map(id=>[id,z.id] as const)));
  const stats=new Map(zones.map(z=>[z.id,{...z,count:0,collected:0,verified:0,litres:0,tins:0,unknownOil:0}]));
  const staff:Record<string,{collected:number;verified:number}>=Object.create(null);
  let lastSync:string|null=null;
  const points=rows.map(r=>{
   const m=locate(r.lat,r.lng),zoneId=m.bodyId?zoneFor.get(m.bodyId)||null:null;
   const verified=r.status==='collected'&&r.coverageVerifiedAt instanceof Date&&r.updatedAt instanceof Date&&r.coverageVerifiedAt>=r.updatedAt;
   const a=zoneId?stats.get(zoneId):undefined;
   if(a){a.count++;if(r.status==='collected'){a.collected++;if(verified)a.verified++;if(typeof r.monthlyOilRequirement==='number'&&Number.isFinite(r.monthlyOilRequirement)&&r.monthlyOilRequirement>=0&&r.monthlyOilUnit==='litres')a.litres+=r.monthlyOilRequirement;else if(typeof r.monthlyOilRequirement==='number'&&Number.isFinite(r.monthlyOilRequirement)&&r.monthlyOilRequirement>=0&&r.monthlyOilUnit==='tins')a.tins+=r.monthlyOilRequirement;else a.unknownOil++;}}
   if(r.status==='collected'){const name=typeof r.collectedBy==='string'?r.collectedBy:'Unattributed public / legacy';const v=staff[name]||(staff[name]={collected:0,verified:0});v.collected++;if(verified)v.verified++}
   if(r.clientSubmissionId&&r.createdAt instanceof Date){const iso=r.createdAt.toISOString();if(!lastSync||iso>lastSync)lastSync=iso}
   return {...r,_id:r._id.toString(),membership:m.kind,bodyId:m.bodyId,zoneId,verified,gpsReview:gpsReview({lat:r.lat,lng:r.lng,geo:r.geo,gps:r.gps,gpsAccuracy:r.gpsAccuracy,gpsCapturedAt:r.gpsCapturedAt,gpsMethod:r.gpsMethod})};
  });
  return send({version:config?.version||0,zones:[...stats.values()].map(z=>({...z,state:coverageState(z.target,z.verified)})),points,staff:staffList(),staffStats:Object.entries(staff).map(([name,v])=>({name,...v})),lastSync,asOf:new Date().toISOString()});
 }catch(e){console.error('Territory read failed',e instanceof Error?e.name:'Error');return send({error:'Coverage data unavailable'},503)}
}
export async function POST(req:NextRequest){
 const s=admin(req);if(!s)return send({error:'Administrator access required'},403);
 try{
  const origin=req.headers.get('origin');if(!origin||new URL(origin).host!==req.headers.get('host'))return send({error:'Invalid origin'},403);
  const raw=await req.text();if(raw.length>150000)return send({error:'Request too large'},413);
  const body=JSON.parse(raw),d=await db();
  if(body.action==='verify'){
   const v=z.object({id:z.string().regex(/^[a-f0-9]{24}$/i),updatedAt:z.string().datetime(),verified:z.boolean()}).parse(body);
   const c=d.collection('locations'),filter={_id:new ObjectId(v.id),updatedAt:new Date(v.updatedAt),status:'collected'};
   if(v.verified){const current=await c.findOne(filter,{projection:{lat:1,lng:1}});if(!current||locate(current.lat,current.lng).kind!=='inside')return send({error:'Resolve location review before verification'},409);}
   const r=await c.updateOne(filter,v.verified?{$set:{coverageVerifiedAt:new Date(),coverageVerifiedBy:s.user}}:{$unset:{coverageVerifiedAt:'',coverageVerifiedBy:''}},{writeConcern:{w:'majority'}});
   return r.matchedCount?send({ok:true}):send({error:'Record changed or is not collected. Refresh and review again.'},409);
  }
  if(body.action==='zones'){
   const v=z.object({version:z.number().int().min(0),zones:z.array(zoneSchema).min(1).max(106)}).parse(body);
   if(!validatePartition(v.zones,ids))return send({error:'Every local body must belong to exactly one zone'},400);
   if(v.zones.some(z=>z.staff&&!staffList().includes(z.staff)))return send({error:'Unknown staff account'},400);
   const c=d.collection<Config>('territory_config');
   if(v.version===0){try{await c.insertOne({_id:'malappuram',version:1,zones:v.zones},{writeConcern:{w:'majority'}});return send({ok:true})}catch(e){if(e instanceof MongoServerError&&e.code===11000)return send({error:'Zones changed. Refresh before editing.'},409);throw e}}
   const r=await c.updateOne({_id:'malappuram',version:v.version},{$set:{zones:v.zones},$inc:{version:1}},{writeConcern:{w:'majority'}});
   return r.matchedCount?send({ok:true}):send({error:'Zones changed. Refresh before editing.'},409);
  }
  return send({error:'Unknown action'},400);
 }catch(e){if(e instanceof z.ZodError||e instanceof SyntaxError)return send({error:'Invalid territory input'},400);console.error('Territory write failed',e instanceof Error?e.name:'Error');return send({error:'Unable to save territory changes'},503)}
}
