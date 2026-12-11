import type {Metadata,Viewport} from 'next';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import TradingHome from './TradingHome';
import {siteUrl,description,phone,pageMetadata,jsonLd} from './seo';
import {getSiteContent} from './site-content-server';
import {siteCategories,phoneLink} from './site-content';
import './trading-home.css';
export const dynamic='force-dynamic';
export async function generateMetadata():Promise<Metadata>{const content=await getSiteContent();return {...pageMetadata(content['home.seoTitle'],content['home.seoDescription'],'/'),...(process.env.GOOGLE_SITE_VERIFICATION?{verification:{google:process.env.GOOGLE_SITE_VERIFICATION}}:{})}}
export const viewport:Viewport={themeColor:'#590B32'};
export default async function Home(){
 const content=await getSiteContent();const categories=siteCategories(content);const description=content['home.seoDescription'];const phone=phoneLink(content).slice(4);
 const structured={'@context':'https://schema.org','@graph':[
  {'@type':'Organization','@id':siteUrl+'/#organization',name:'AMAANI',url:siteUrl+'/',logo:siteUrl+'/icon.svg',telephone:phone,description},
  {'@type':'WebSite','@id':siteUrl+'/#website',name:'AMAANI',url:siteUrl+'/',publisher:{'@id':siteUrl+'/#organization'},inLanguage:'en'},
  {'@type':'WebPage','@id':siteUrl+'/#webpage',url:siteUrl+'/',name:content['home.seoTitle'],description,isPartOf:{'@id':siteUrl+'/#website'},about:{'@id':siteUrl+'/#organization'},mainEntity:{'@type':'ItemList',itemListElement:categories.map((category,i)=>({'@type':'ListItem',position:i+1,name:category.name,url:siteUrl+'/products/'+category.slug}))}}
 ]};
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(structured)}}/><TradingHome content={content} heroVideoAvailable={existsSync(join(process.cwd(),'public','amaani-hero.mp4'))}/></>;
}
