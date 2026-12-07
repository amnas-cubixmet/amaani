import {NextRequest,NextResponse} from 'next/server';
import {createHash,randomUUID} from 'node:crypto';
import {z} from 'zod';
import {MongoServerError} from 'mongodb';
import {db} from '../../../lib/db';
import {businessSchema} from '../../../lib/business';
import {GPS_LIMITS,validCoordinates} from '../../../lib/gps-capture.mjs';
export const runtime='nodejs';
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
const schema=businessSchema.extend({salesStatus:businessSchema.shape.salesStatus.default('new'),consent:z.literal(true),clientSubmissionId:z.string().uuid().optional(),submissionVersion:z.number().int().min(1).max(1000000).default(1),consentedAt:z.string().datetime().optional()}).refine(v=>!v.clientSubmissionId||!!v.consentedAt,{message:'Consent timestamp required'});
export async function POST(req:NextRequest){
 try{
  const origin=req.headers.get('origin');
  if(origin&&new URL(origin).host!==req.headers.get('host'))return reply({error:'Invalid origin'},403);
  if(!req.headers.get('content-type')?.startsWith('application/json'))return reply({error:'Unsupported request'},415);
  const raw=await req.text();if(raw.length>10000)return reply({error:'Request too large'},413);
  const input=schema.parse(JSON.parse(raw));const d=await db();
  const {consent,clientSubmissionId:providedId,submissionVersion,consentedAt:providedConsent,...business}=input;
  const clientSubmissionId=providedId||randomUUID();
  const consentedAt=providedConsent||new Date().toISOString();
  const point={...business,salesStatus:'new'};
  const digest=createHash('sha256').update(JSON.stringify({point,consent,consentedAt,submissionVersion})).digest('hex');
  const locations=d.collection('locations');
  await locations.createIndex({clientSubmissionId:1},{unique:true,partialFilterExpression:{clientSubmissionId:{$type:'string'}},name:'unique_client_submission'});
  const receipt=()=>reply({ok:true,clientSubmissionId,submissionVersion});
  const checkExisting=async()=>{
   const existing=await locations.findOne({clientSubmissionId},{projection:{submissionVersion:1,submissionDigest:1},readConcern:{level:'majority'}});
   if(!existing)return null;
   return existing.submissionVersion===submissionVersion&&existing.submissionDigest===digest?receipt():reply({error:'Submission version conflict; existing record was not changed.'},409);
  };
  const previous=await checkExisting();if(previous)return previous;
  if(!validCoordinates(point.lat,point.lng))return reply({error:'Invalid GPS coordinates'},400);
  // Legacy queued requests have no metadata; retain compatibility and surface review flags.
  const hasMetadata=point.gpsAccuracy!==undefined||point.gpsCapturedAt!==undefined||point.gpsMethod!==undefined;
  if(hasMetadata&&(point.gpsMethod!=='stable-watch-v1'||point.gpsAccuracy===undefined||point.gpsAccuracy>GPS_LIMITS.good||!point.gpsCapturedAt))return reply({error:'A stable GPS capture within the accuracy threshold is required'},400);
  const rates=d.collection<{_id:string;count:number;expiresAt:Date}>('public_submission_limits');
  await rates.createIndex({expiresAt:1},{expireAfterSeconds:0});
  const window=Math.floor(Date.now()/600000);
  const address=(req.headers.get('x-real-ip')||req.headers.get('x-forwarded-for')?.split(',')[0]||'unknown').trim().slice(0,128);
  const key=createHash('sha256').update(address).digest('hex');
  for(const [bucket,limit] of [[key,20],['global',300]] as const){
   const count=await rates.findOneAndUpdate({_id:bucket+':'+window},{$inc:{count:1},$set:{expiresAt:new Date((window+2)*600000)}},{upsert:true,returnDocument:'after'});
   if((count?.count||0)>limit)return reply({error:'Submission limit reached. Please try again later.'},429);
  }
  try{
   const result=await locations.insertOne({...point,geo:{type:'Point',coordinates:[point.lng,point.lat]},gps:{lat:point.lat,lng:point.lng},district:'Malappuram',status:'collected',schemaVersion:2,source:'public',consent,consentedAt:new Date(consentedAt),clientSubmissionId,submissionVersion,submissionDigest:digest,createdAt:new Date(),updatedAt:new Date()},{writeConcern:{w:'majority'}});
   if(!result.acknowledged)return reply({error:'Database acknowledgement unavailable'},503);
   return reply({ok:true,clientSubmissionId,submissionVersion},201);
  }catch(e){
   if(e instanceof MongoServerError&&e.code===11000){const prior=await checkExisting();if(prior)return prior;return reply({error:'Submission awaiting acknowledgement'},503)}
   throw e;
  }
 }catch(e){if(e instanceof z.ZodError||e instanceof SyntaxError)return reply({error:'Please check your form fields and location.'},400);console.error('Public submission failed',e instanceof Error?e.name:'Error');return reply({error:'Unable to save now. Please try again.'},503)}
}
