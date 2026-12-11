import {cache} from 'react';
import {unstable_cache} from 'next/cache';
import {db} from '../lib/db';
import {defaultContent,mergeContent,type SiteValues} from './site-content';
export const CONTENT_TAG='amaani-website-content-v1';
export type ContentDocument={_id:string;revision:number;values:SiteValues;updatedAt:Date;updatedBy:string};
export const CONTENT_ID='public-website';
export async function contentCollection(){return (await db()).collection<ContentDocument>('website_content')}
export async function readContentDocument(){return (await contentCollection()).findOne({_id:CONTENT_ID})}
const cachedContent=unstable_cache(async()=>mergeContent((await readContentDocument())?.values),['amaani-website-content-v1'],{tags:[CONTENT_TAG],revalidate:60});
export const getSiteContent=cache(async()=>{try{return await cachedContent()}catch(e){console.error('Website content read failed',e instanceof Error?e.name:'Error');return {...defaultContent}}});
