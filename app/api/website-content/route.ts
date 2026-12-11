import {NextRequest,NextResponse} from 'next/server';
import {revalidateTag} from 'next/cache';
import {verify} from '../../../lib/auth';
import {contentCollection,readContentDocument,CONTENT_ID,CONTENT_TAG} from '../../site-content-server';
import {mergeContent,validateContent} from '../../site-content';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const send=(value:unknown,status=200)=>NextResponse.json(value,{status,headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'}});
const session=(req:NextRequest)=>verify(req.cookies.get('amaani_session')?.value);
function sameOrigin(req:NextRequest){try{const origin=req.headers.get('origin');return !!origin&&new URL(origin).host===req.headers.get('host')}catch{return false}}
export async function GET(req:NextRequest){
 const s=session(req);if(!s)return send({error:'Sign in required'},401);if(s.role!=='admin')return send({error:'Administrator access required'},403);
 try{const doc=await readContentDocument();return send({values:mergeContent(doc?.values),revision:doc?.revision||0,updatedAt:doc?.updatedAt||null})}catch{return send({error:'Database unavailable. Nothing was changed.'},503)}
}
export async function PUT(req:NextRequest){
 const s=session(req);if(!s)return send({error:'Sign in required'},401);if(s.role!=='admin'||!sameOrigin(req))return send({error:'Forbidden'},403);
 let body;try{const raw=await req.text();if(raw.length>300000)return send({error:'Content is too large'},413);body=JSON.parse(raw)}catch{return send({error:'Invalid request'},400)}
 const values=validateContent(body?.values);const revision=body?.revision;
 if(!values||!Number.isSafeInteger(revision)||revision<0)return send({error:'Check required fields, lengths and image selections.'},400);
 try{
  const collection=await contentCollection();const updatedAt=new Date();const next={values,revision:revision+1,updatedAt,updatedBy:s.user};
  if(revision===0){try{await collection.insertOne({_id:CONTENT_ID,...next})}catch(e){if((e as {code?:number})?.code===11000)return send({error:'Content changed in another session. Reload before saving.'},409);throw e}}
  else{const result=await collection.updateOne({_id:CONTENT_ID,revision},{$set:next});if(result.matchedCount!==1)return send({error:'Content changed in another session. Reload before saving.'},409)}
  revalidateTag(CONTENT_TAG,{expire:0});
  return send({values,revision:next.revision,updatedAt});
 }catch(e){console.error('Content save failed',e instanceof Error?e.name:'Error');return send({error:'Could not confirm the save. Reload and check the saved version.'},503)}
}
