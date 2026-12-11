import fields from './site-content-defaults.json';
import categories from './seo-categories.json';
export type SiteValues=Record<string,string>;
export type ContentField={value:string;label:string;group:string;kind?:'short'|'long'|'choice'|'phone';choices?:string[]};
export const contentFields:Record<string,ContentField>=fields as Record<string,ContentField>;
export const defaultContent:SiteValues=Object.fromEntries(Object.entries(contentFields).map(([key,f])=>[key,f.value]));
export function validField(key:string,value:unknown):value is string{
 const field=Object.hasOwn(contentFields,key)?contentFields[key]:undefined;
 if(!field||typeof value!=='string'||!value.trim()||value.length>(field.kind==='short'?240:4000))return false;
 if(field.kind==='choice')return !!field.choices?.includes(value);
 if(field.kind==='phone')return /^\+[1-9][0-9 ]{6,22}$/.test(value)&&value.replace(/\D/g,'').length<=15&&value.replace(/\D/g,'').length>=7;
 return true;
}
export function mergeContent(input:unknown):SiteValues{
 const out={...defaultContent};if(input&&typeof input==='object'&&!Array.isArray(input))for(const [key,value] of Object.entries(input))if(validField(key,value))out[key]=value;
 return out;
}
export function validateContent(input:unknown):SiteValues|null{
 if(!input||typeof input!=='object'||Array.isArray(input))return null;
 const entries=Object.entries(input);if(entries.length!==Object.keys(contentFields).length)return null;
 if(!entries.every(([key,value])=>validField(key,value)))return null;
 return Object.fromEntries(entries) as SiteValues;
}
export function siteCategories(content:SiteValues){return categories.map(c=>{
 const k='product.'+c.key;return {...c,name:content[k+'.name'],title:content[k+'.title'],intro:content[k+'.intro'],overview:content[k+'.overview'],details:c.details.map((_,i)=>content[k+'.detail'+i]),qa:c.qa.map((_,i)=>[content[k+'.question'+i],content[k+'.answer'+i]])};
})}
export function selectedImage(content:SiteValues,key:string){return content['product.'+key+'.image']||defaultContent['product.'+key+'.image']}
export function phoneLink(content:SiteValues){return 'tel:+'+content['global.phone'].replace(/\D/g,'')}
export function waLink(content:SiteValues,message:string){return 'https://wa.me/'+content['global.phone'].replace(/\D/g,'')+'?text='+encodeURIComponent(message)}
export function quoteText(content:SiteValues,category:string){return content['global.quoteTemplate'].replaceAll('{{category}}',category)}
