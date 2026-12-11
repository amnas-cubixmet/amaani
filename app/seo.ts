import type {Metadata} from 'next';
export const siteUrl=(()=>{
 try{const url=new URL(process.env.SITE_URL||'https://www.globalamaani.com');if(url.protocol==='https:'&&!url.username&&!url.password)return url.origin}catch{}
 return 'https://www.globalamaani.com';
})();
export const siteName='AMAANI';
export const description='Explore bulk food and commodity sourcing with AMAANI. Enquire about edible oils, coconut products, fresh produce, rice, grains and spices.';
export const isPreview=process.env.VERCEL_ENV==='preview';
export const publicRoutes=['/','/products','/food-sourcing','/contact'] as const;
export const phone='+919526888999';
export const whatsapp=(message:string)=>'https://wa.me/919526888999?text='+encodeURIComponent(message);
export function pageMetadata(title:string,summary:string,path:string,image='/opengraph-image'):Metadata{
 return {title,description:summary,alternates:{canonical:path},robots:isPreview?{index:false,follow:false,googleBot:{index:false,follow:false}}:{index:true,follow:true,googleBot:{index:true,follow:true,'max-image-preview':'large','max-snippet':-1,'max-video-preview':-1}},openGraph:{title,description:summary,url:path,siteName,type:'website',locale:'en_IN',images:[{url:image,alt:title}]},twitter:{card:'summary_large_image',title,description:summary,images:[image]}};
}
export function jsonLd(data:unknown){return JSON.stringify(data).replace(/</g,()=>String.fromCharCode(92)+'u003c')}

export function quoteMessage(category:string){return 'Hello AMAANI, I would like to request a quote.\nProduct category: '+category+'\nProduct/specification: \nQuantity: \nPacking: \nDelivery destination: \nRequired date: ';}
