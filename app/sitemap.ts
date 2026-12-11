import type {MetadataRoute} from 'next';
import {siteUrl,isPreview,publicRoutes} from './seo';
import {getSiteContent} from './site-content-server';
import {siteCategories,selectedImage} from './site-content';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 if(isPreview)return [];
 const content=await getSiteContent();const categories=siteCategories(content);
 return [...publicRoutes.map(path=>({url:siteUrl+path})),...categories.map(c=>({url:siteUrl+'/products/'+c.slug,images:[siteUrl+selectedImage(content,c.key)]}))];
}
