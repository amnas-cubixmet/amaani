import type {MetadataRoute} from 'next';
import {siteUrl} from './seo';
import categories from './seo-categories.json';
export default function sitemap():MetadataRoute.Sitemap{
 return [{url:siteUrl+'/',images:categories.map(c=>siteUrl+'/images/'+c.slug+'.png')},...categories.map(c=>({url:siteUrl+'/products/'+c.slug,images:[siteUrl+'/images/'+c.slug+'.png']}))];
}
