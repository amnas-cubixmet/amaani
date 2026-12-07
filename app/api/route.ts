import {NextRequest,NextResponse} from 'next/server';
import {ObjectId} from 'mongodb';
import {z} from 'zod';
import {db} from '../../lib/db';
import {businessSchema,categories} from '../../lib/business';
import {GPS_LIMITS,validCoordinates} from '../../lib/gps-capture.mjs';
import {accounts,adminEmail,login,sign,verify} from '../../lib/auth';
export const runtime='nodejs';
const send=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
const str=z.string().trim().min(1).max(160);
const optional=z.string().trim().max(500).default('');
const id=z.string().regex(/^[a-f0-9]{24}$/i);
const coords=z.object({lat:z.number().min(-90).max(90),lng:z.number().min(-180).max(180)});
const cookie='amaani_session';
const point=coords.extend({name:str,category:z.enum(categories),address:optional});
function session(req:NextRequest){return verify(req.cookies.get(cookie)?.value)}
function safeOrigin(req:NextRequest){const origin=req.headers.get('origin');return !origin||new URL(origin).host===req.headers.get('host')}
export async function GET(req:NextRequest){
 const s=session(req);if(!s)return send({error:'Sign in required'},401);
 try{
 const d=await db();const routes=await d.collection('routes').find(s.role==='admin'?{}:{staff:s.user}).sort({date:-1}).limit(1000).toArray();
 const filter=s.role==='admin'?{}:{_id:{$in:routes.flatMap(r=>r.stops as string[]).filter(ObjectId.isValid).map(x=>new ObjectId(x))}};
 const locations=await d.collection('locations').find(filter).sort({createdAt:-1}).limit(5000).toArray();
 return send({user:{user:s.user,role:s.role},locations,routes,staff:s.role==='admin'?Object.keys(accounts()).filter(x=>x!==adminEmail()):[]});
 }catch(e){console.error('Database read failed',e instanceof Error?e.name:'Error');return send({error:'Database unavailable. Check server configuration.'},503)}
}
export async function POST(req:NextRequest){
 try{
 if(!safeOrigin(req))return send({error:'Invalid origin'},403);
 const body=await req.json();const action=z.string().parse(body.action);
 if(action==='login'){
  const input=z.object({user:z.string().trim().min(1).max(160),password:z.string().max(256),remember:z.boolean().optional()}).parse(body);
  const d=await db();const key='login:'+input.user.toLowerCase();const window=Math.floor(Date.now()/600000);
  const attempt=await d.collection('login_attempts').findOneAndUpdate({_id:new ObjectId(Buffer.from(require('node:crypto').createHash('sha256').update(key+window).digest().subarray(0,12)))},{$inc:{count:1},$set:{expiresAt:new Date((window+2)*600000)}},{upsert:true,returnDocument:'after'});
  if((attempt?.count||0)>15)return send({error:'Too many attempts; try again later.'},429);
  await d.collection('login_attempts').createIndex({expiresAt:1},{expireAfterSeconds:0});
  const s=login(input.user,input.password,input.remember);if(!s)return send({error:'Invalid credentials'},401);
  const res=send({ok:true});res.cookies.set(cookie,sign(s),{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/',...(input.remember?{maxAge:604800}:{})});return res;
 }
 if(action==='logout'){const r=send({ok:true});r.cookies.delete(cookie);return r}
 const s=session(req);if(!s)return send({error:'Sign in required'},401);const d=await db();
 if(action==='createLocation'){
  if(s.role!=='admin')return send({error:'Forbidden'},403);
  const v=point.parse(body);await d.collection('locations').insertOne({...v,geo:{type:'Point',coordinates:[v.lng,v.lat]},district:'Malappuram',salesStatus:'new',status:'pending',createdAt:new Date(),updatedAt:new Date()});return send({ok:true},201);
 }
 if(action==='createRoute'){
  if(s.role!=='admin')return send({error:'Forbidden'},403);
  const v=z.object({name:str,staff:str,date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),stops:z.array(id).min(1).max(200)}).parse(body);
  if(v.staff===adminEmail()||!Object.hasOwn(accounts(),v.staff))return send({error:'Unknown staff account'},400);
  const stops=[...new Set(v.stops)];if(await d.collection('locations').countDocuments({_id:{$in:stops.map(x=>new ObjectId(x))}})!==stops.length)return send({error:'Unknown location'},400);
  await d.collection('routes').insertOne({...v,stops,createdAt:new Date()});return send({ok:true},201);
 }
 if(action==='submit'||action==='revisit'){
  const locationId=id.parse(body.locationId);
  if(s.role==='staff'&&!await d.collection('routes').findOne({staff:s.user,stops:locationId}))return send({error:'Not assigned'},403);
  const _id=new ObjectId(locationId);const c=d.collection('locations');
  if(action==='revisit'){const r=await c.updateOne({_id},{$set:{status:'revisit',updatedAt:new Date()}});return send({ok:!!r.matchedCount},r.matchedCount?200:404)}
  const values=businessSchema.parse(body.values);
  const current=await c.findOne({_id});if(!current)return send({error:'Location not found'},404);
  const expected=z.string().datetime().optional().parse(body.expectedUpdatedAt);
  const recaptured=z.boolean().optional().parse(body.gpsRecaptured)===true;
  if(expected&&(!(current.updatedAt instanceof Date)||current.updatedAt.toISOString()!==expected))return send({error:'Record changed. Reopen the editor before saving.'},409);
  const {lat,lng,gpsAccuracy,gpsCapturedAt,gpsMethod,...details}=values;
  if(!recaptured&&(lat!==current.lat||lng!==current.lng))return send({error:'Location changed without explicit GPS recapture. Reopen the editor.'},409);
  if(recaptured&&(!expected||!validCoordinates(lat,lng)||gpsMethod!=='stable-watch-v1'||gpsAccuracy===undefined||gpsAccuracy>GPS_LIMITS.good||!gpsCapturedAt))return send({error:'Capture a stable location before correcting the record.'},400);
  if(!recaptured&&current.status==='pending'&&(current.gpsMethod!=='stable-watch-v1'||typeof current.gpsAccuracy!=='number'||current.gpsAccuracy<0||current.gpsAccuracy>GPS_LIMITS.good||!current.gpsCapturedAt))return send({error:'Capture the actual premises before completing a planned location.'},400);
  // Ordinary edits leave all existing coordinate representations and GPS metadata untouched.
  const location=recaptured?{lat,lng,gpsAccuracy,gpsCapturedAt,gpsMethod,geo:{type:'Point',coordinates:[lng,lat]},gps:{lat,lng}}:{};
  const filter={_id,updatedAt:current.updatedAt===undefined?{$exists:false}:current.updatedAt};
  const r=await c.updateOne(filter,{$set:{...details,...location,district:'Malappuram',schemaVersion:2,status:'collected',updatedAt:new Date(),collectedBy:s.user}});
  return r.matchedCount?send({ok:true}):send({error:'Record changed before saving. Reopen the editor.'},409);
 }
 return send({error:'Unknown action'},400);
 }catch(e){if(e instanceof z.ZodError)return send({error:e.issues.map(i=>i.path.join('.')+': '+i.message).join('; ')},400);console.error('Request failed',e instanceof Error?e.name:'Error');return send({error:'Request failed. Check configuration.'},503)}
}
