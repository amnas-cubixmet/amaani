import type {MetadataRoute} from 'next';
import {siteUrl} from './seo';
export default function robots():MetadataRoute.Robots{
 // Allow crawling pages carrying noindex so crawlers can read that directive.
 return {rules:{userAgent:'*',allow:'/',disallow:'/api/'},sitemap:siteUrl+'/sitemap.xml'};
}
