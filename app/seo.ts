import type {Metadata} from 'next';
export const siteUrl=(()=>{
 try{const url=new URL(process.env.SITE_URL||'https://amaani.vercel.app');if(url.protocol==='https:'&&!url.username&&!url.password)return url.origin}catch{}
 return 'https://amaani.vercel.app';
})();
export const siteName='AMAANI';
export const description='Food and commodity trading enquiries for edible oils, coconut products, fresh produce, rice, grains, spices, dry goods and bulk supply. Discuss your requirements with AMAANI.';
export const phone='+919526888999';
export const whatsapp=(message:string)=>'https://wa.me/919526888999?text='+encodeURIComponent(message);
export function pageMetadata(title:string,summary:string,path:string,image='/opengraph-image'):Metadata{
 return {title,description:summary,alternates:{canonical:path},robots:{index:true,follow:true,googleBot:{index:true,follow:true,'max-image-preview':'large','max-snippet':-1,'max-video-preview':-1}},openGraph:{title,description:summary,url:path,siteName,type:'website',locale:'en_IN',images:[{url:image,alt:title}]},twitter:{card:'summary_large_image',title,description:summary,images:[image]}};
}
export function jsonLd(data:unknown){return JSON.stringify(data).replace(/</g,'\\u003c')}
