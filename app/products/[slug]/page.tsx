import type {Metadata} from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {siteUrl,pageMetadata,jsonLd,whatsapp,quoteMessage} from '../../seo';
import categories from '../../seo-categories.json';
import optimizedImages from '../../trading-optimized-images.json';
import '../../trading-home.css';
type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return categories.map(c=>({slug:c.slug}))}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params;const c=categories.find(item=>item.slug===slug);if(!c)return {title:'Category not found',robots:{index:false,follow:false}};
 return pageMetadata(c.title+' | AMAANI',c.intro,'/products/'+c.slug,'/images/'+c.slug+'.png');
}
export default async function ProductPage({params}:Props){
 const {slug}=await params;const c=categories.find(item=>item.slug===slug);if(!c)notFound();
 const url=siteUrl+'/products/'+c.slug;
 const original='/images/'+c.slug+'.png';
 const optimized=(optimizedImages as Record<string,string>)[c.key];
 const schema={'@context':'https://schema.org','@graph':[
 {'@type':'WebPage','@id':url+'#webpage',url,name:c.title+' | AMAANI',description:c.intro,isPartOf:{'@id':siteUrl+'/#website'},about:{'@id':siteUrl+'/#organization'}},
 {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:siteUrl+'/'},{'@type':'ListItem',position:2,name:'Products',item:siteUrl+'/products'},{'@type':'ListItem',position:3,name:c.name,item:url}]}
 ]};
 return <main className="th-home th-category-page"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(schema)}}/>
 <header className="th-category-header th-wrap"><Link href="/" className="th-category-brand">AMAANI</Link><Link href="/products">All products</Link></header>
 <div className="th-wrap th-section"><nav aria-label="Breadcrumb" className="th-category-breadcrumb"><Link href="/">Home</Link><span aria-hidden="true"> / </span><Link href="/products">Products</Link><span aria-hidden="true"> / </span><span>{c.name}</span></nav>
 <div className="th-category-layout"><div><h1>{c.title}</h1><p className="th-category-intro">{c.intro}</p><p>{c.overview}</p><h2>What to include in your enquiry</h2><ul>{c.details.map(detail=><li key={detail}>{detail}</li>)}</ul>
 <p>Availability, specifications, packing, pricing and delivery arrangements are confirmed through enquiry. Images are illustrative.</p>
 <div className="th-actions"><a className="th-btn th-primary" href={whatsapp(quoteMessage(c.name))} target="_blank" rel="noopener noreferrer">Request a quote on WhatsApp</a><a className="th-btn th-outline" href="tel:+919526888999">Call AMAANI</a></div></div>
 <div className="th-category-image"><Image src={optimized||original} alt={c.name+' — illustrative product photograph'} width={960} height={640} sizes="(max-width: 350px) calc(100vw - 24px), (max-width: 680px) calc(100vw - 32px), (max-width: 1304px) 45vw, 544px" loading="eager" fetchPriority="high" quality={75}/></div></div>
 <section className="th-category-related th-buyer-questions"><h2>Buyer questions</h2>{c.qa.map(([question,answer])=><div className="th-buyer-answer" key={question}><h3>{question}</h3><p>{answer}</p></div>)}<p><Link href="/food-sourcing">Read our food sourcing enquiry guide</Link></p></section><section className="th-category-related"><h2>Explore other categories</h2><div>{categories.filter(item=>item.slug!==slug).map(item=><Link key={item.slug} href={'/products/'+item.slug}>{item.name}</Link>)}</div></section>
 </div><footer className="th-wrap th-category-header"><Link href="/">AMAANI</Link><a href="/image-credits">Image credits</a></footer></main>;
}
