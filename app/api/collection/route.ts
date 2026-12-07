import {NextRequest,NextResponse} from 'next/server';
import {createHash} from 'node:crypto';
import {z} from 'zod';
import {db} from '../../../lib/db';
import {businessSchema} from '../../../lib/business';
export const runtime='nodejs';
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
const schema=businessSchema.extend({salesStatus:businessSchema.shape.salesStatus.default('new'),consent:z.literal(true)});
export async function POST(req:NextRequest){
 try{
  const origin=req.headers.get('origin');
  if(origin&&new URL(origin).host!==req.headers.get('host'))return reply({error:'Invalid origin'},403);
  if(!req.headers.get('content-type')?.startsWith('application/json'))return reply({error:'Unsupported request'},415);
  const raw=await req.text();if(raw.length>10000)return reply({error:'Request too large'},413);
  const input=schema.parse(JSON.parse(raw));const d=await db();
  const rates=d.collection<{_id:string;count:number;expiresAt:Date}>('public_submission_limits');
  await rates.createIndex({expiresAt:1},{expireAfterSeconds:0});
  const window=Math.floor(Date.now()/600000);
  const address=(req.headers.get('x-real-ip')||req.headers.get('x-forwarded-for')?.split(',')[0]||'unknown').trim().slice(0,128);
  const key=createHash('sha256').update(address).digest('hex');
  for(const [bucket,limit] of [[key,20],['global',300]] as const){
   const count=await rates.findOneAndUpdate({_id:bucket+':'+window},{$inc:{count:1},$set:{expiresAt:new Date((window+2)*600000)}},{upsert:true,returnDocument:'after'});
   if((count?.count||0)>limit)return reply({error:'Submission limit reached. Please try again later.'},429);
  }
  const {consent,...point}=input;
  await d.collection('locations').insertOne({...point,geo:{type:'Point',coordinates:[point.lng,point.lat]},gps:{lat:point.lat,lng:point.lng},district:'Malappuram',status:'collected',schemaVersion:2,source:'public',consent,createdAt:new Date(),updatedAt:new Date()});
  return reply({ok:true},201);
 }catch(e){if(e instanceof z.ZodError||e instanceof SyntaxError)return reply({error:'Please check your form fields and location.'},400);console.error('Public submission failed',e instanceof Error?e.name:'Error');return reply({error:'Unable to save now. Please try again.'},503)}
}
