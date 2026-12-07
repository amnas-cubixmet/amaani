import {NextRequest,NextResponse} from 'next/server';
import {ObjectId} from 'mongodb';
import {verify} from '../../../../lib/auth';
import {db} from '../../../../lib/db';
import {gpsReview} from '../../../../lib/gps-capture.mjs';
import {locator} from '../../../../lib/territory-geo.mjs';
import type {Dataset,Zone} from '../../../../lib/territory-geo.mjs';
import raw from '../../../../data/malappuram.json';
export const runtime='nodejs';
const dataset=raw as unknown as Dataset;
const locate=locator(dataset);
const names=new Map(dataset.localBodies.features.map(f=>[f.properties.id,f.properties.name]));
const send=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(req:NextRequest,{params}:{params:Promise<{id:string}>}){
 const session=verify(req.cookies.get('amaani_session')?.value);
 if(!session)return send({error:'Sign in required'},401);
 const {id}=await params;
 if(!/^[a-f0-9]{24}$/i.test(id))return send({error:'Lead not found'},404);
 try{
  const d=await db();
  if(session.role==='staff'&&!await d.collection('routes').findOne({staff:session.user,stops:id}))return send({error:'Lead not found or not assigned'},404);
  const r=await d.collection('locations').findOne({_id:new ObjectId(id)});
  if(!r)return send({error:'Lead not found'},404);
  const membership=locate(r.lat,r.lng);
  const config=await d.collection<{_id:string;zones:Zone[]}>('territory_config').findOne({_id:'malappuram'});
  const zone=membership.bodyId?config?.zones.find(z=>z.members.includes(membership.bodyId!)):undefined;
  const areaName=membership.bodyId?names.get(membership.bodyId):undefined;
  const verified=r.status==='collected'&&r.coverageVerifiedAt instanceof Date&&r.updatedAt instanceof Date&&r.coverageVerifiedAt>=r.updatedAt;
  return send({role:session.role,areaName,zoneName:zone?.name||(config?undefined:areaName),point:{...r,_id:r._id.toString(),membership:membership.kind,bodyId:membership.bodyId,zoneId:zone?.id||(membership.bodyId&&!config?'local:'+membership.bodyId:null),verified,gpsReview:gpsReview({lat:r.lat,lng:r.lng,geo:r.geo,gps:r.gps,gpsAccuracy:r.gpsAccuracy,gpsCapturedAt:r.gpsCapturedAt,gpsMethod:r.gpsMethod})}});
 }catch(e){console.error('Lead read failed',e instanceof Error?e.name:'Error');return send({error:'Unable to load this lead. Retry when online.'},503)}
}
