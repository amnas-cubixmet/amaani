import type {Metadata,Viewport} from 'next';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import TradingHome from './TradingHome';
import {siteUrl,description,phone,pageMetadata,jsonLd} from './seo';
import categories from './seo-categories.json';
import './trading-home.css';
export const metadata:Metadata={...pageMetadata('AMAANI | Bulk Food Sourcing & Commodity Trading',description,'/'),...(process.env.GOOGLE_SITE_VERIFICATION?{verification:{google:process.env.GOOGLE_SITE_VERIFICATION}}:{})};
export const viewport:Viewport={themeColor:'#590B32'};
export default function Home(){
 const structured={'@context':'https://schema.org','@graph':[
  {'@type':'Organization','@id':siteUrl+'/#organization',name:'AMAANI',url:siteUrl+'/',logo:siteUrl+'/icon.svg',telephone:phone,description},
  {'@type':'WebSite','@id':siteUrl+'/#website',name:'AMAANI',url:siteUrl+'/',publisher:{'@id':siteUrl+'/#organization'},inLanguage:'en'},
  {'@type':'WebPage','@id':siteUrl+'/#webpage',url:siteUrl+'/',name:'AMAANI | Bulk Food Sourcing & Commodity Trading',description,isPartOf:{'@id':siteUrl+'/#website'},about:{'@id':siteUrl+'/#organization'},mainEntity:{'@type':'ItemList',itemListElement:categories.map((category,i)=>({'@type':'ListItem',position:i+1,name:category.name,url:siteUrl+'/products/'+category.slug}))}}
 ]};
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(structured)}}/><TradingHome heroVideoAvailable={existsSync(join(process.cwd(),'public','amaani-hero.mp4'))}/></>;
}
