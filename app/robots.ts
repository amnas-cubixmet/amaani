import type {MetadataRoute} from 'next';
import {siteUrl,isPreview} from './seo';
export default function robots():MetadataRoute.Robots{
 // Allow crawling pages carrying noindex so crawlers can read that directive.
 if(isPreview)return {rules:{userAgent:'*',allow:'/'}};
 return {rules:{userAgent:'*',allow:'/',disallow:'/api/'},sitemap:siteUrl+'/sitemap.xml'};
}
