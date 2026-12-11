import type {Metadata} from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {siteUrl,pageMetadata,jsonLd,whatsapp,quoteMessage} from '../../seo';
import categoryDefaults from '../../seo-categories.json';
import {getSiteContent} from '../../site-content-server';
import {siteCategories,selectedImage,phoneLink,waLink,quoteText} from '../../site-content';
import optimizedImages from '../../trading-optimized-images.json';
import '../../trading-home.css';
type Props={params:Promise<{slug:string}>};
export const dynamic='force-dynamic';
export const dynamicParams=false;
export function generateStaticParams(){return categoryDefaults.map(c=>({slug:c.slug}))}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const content=await getSiteContent();const t=(key:string)=>content[key];const categories=siteCategories(content);
 const {slug}=await params;const c=categories.find(item=>item.slug===slug);if(!c)return {title:'Category not found',robots:{index:false,follow:false}};
 return pageMetadata(t('product.'+c.key+'.seoTitle'),t('product.'+c.key+'.seoDescription'),'/products/'+c.slug,selectedImage(content,c.key));
}
export default async function ProductPage({params}:Props){
 const content=await getSiteContent();const t=(key:string)=>content[key];const categories=siteCategories(content);
 const {slug}=await params;const c=categories.find(item=>item.slug===slug);if(!c)notFound();
 const url=siteUrl+'/products/'+c.slug;
 const original=selectedImage(content,c.key);
 const imageKey=categories.find(item=>'/images/'+item.slug+'.png'===original)?.key;
 const optimized=imageKey?(optimizedImages as Record<string,string>)[imageKey]:undefined;
 const schema={'@context':'https://schema.org','@graph':[
 {'@type':'WebPage','@id':url+'#webpage',url,name:t('product.'+c.key+'.seoTitle'),description:t('product.'+c.key+'.seoDescription'),isPartOf:{'@id':siteUrl+'/#website'},about:{'@id':siteUrl+'/#organization'}},
 {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:siteUrl+'/'},{'@type':'ListItem',position:2,name:'Products',item:siteUrl+'/products'},{'@type':'ListItem',position:3,name:c.name,item:url}]}
 ]};
 return <main className="th-home th-category-page"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(schema)}}/>
 <header className="th-category-header th-wrap"><Link href="/" className="th-category-brand">AMAANI</Link><Link href="/products">{t("productShared.text1")}</Link></header>
 <div className="th-wrap th-section"><nav aria-label="Breadcrumb" className="th-category-breadcrumb"><Link href="/">{t("productShared.text2")}</Link><span aria-hidden="true"> / </span><Link href="/products">{t("productShared.text3")}</Link><span aria-hidden="true"> / </span><span>{c.name}</span></nav>
 <div className="th-category-layout"><div><h1>{c.title}</h1><p className="th-category-intro">{c.intro}</p><p>{c.overview}</p><h2>{t("productShared.text4")}</h2><ul>{c.details.map(detail=><li key={detail}>{detail}</li>)}</ul>
 <p>{t("productShared.text5")}</p>
 <div className="th-actions"><a className="th-btn th-primary" href={waLink(content,quoteText(content,c.name))} target="_blank" rel="noopener noreferrer">{t("productShared.text6")}</a><a className="th-btn th-outline" href={phoneLink(content)}>{t("productShared.text7")}</a></div></div>
 <div className="th-category-image"><Image src={optimized||original} alt={t('product.'+c.key+'.alt')} width={960} height={640} sizes="(max-width: 350px) calc(100vw - 24px), (max-width: 680px) calc(100vw - 32px), (max-width: 1304px) 45vw, 544px" loading="eager" fetchPriority="high" quality={75}/></div></div>
 <section className="th-category-related th-buyer-questions"><h2>{t("productShared.text8")}</h2>{c.qa.map(([question,answer])=><div className="th-buyer-answer" key={question}><h3>{question}</h3><p>{answer}</p></div>)}<p><Link href="/food-sourcing">{t("productShared.text9")}</Link></p></section><section className="th-category-related"><h2>{t("productShared.text10")}</h2><div>{categories.filter(item=>item.slug!==slug).map(item=><Link key={item.slug} href={'/products/'+item.slug}>{item.name}</Link>)}</div></section>
 </div><footer className="th-wrap th-category-header"><Link href="/">AMAANI</Link><a href="/image-credits">{t("productShared.text11")}</a></footer></main>;
}
