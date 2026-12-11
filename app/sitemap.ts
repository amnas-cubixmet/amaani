import type {MetadataRoute} from 'next';
import {siteUrl,isPreview,publicRoutes} from './seo';
import categories from './seo-categories.json';
export default function sitemap():MetadataRoute.Sitemap{
 if(isPreview)return [];
 return [...publicRoutes.map(path=>({url:siteUrl+path})),...categories.map(c=>({url:siteUrl+'/products/'+c.slug,images:[siteUrl+'/images/'+c.slug+'.png']}))];
}
