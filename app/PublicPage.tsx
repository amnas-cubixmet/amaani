import Link from 'next/link';
import {siteUrl,jsonLd} from './seo';
import type {ReactNode} from 'react';
import type {SiteValues} from './site-content';
export default function PublicPage({title,path,description,type='WebPage',children,content}:{content:SiteValues;title:string;path:string;description:string;type?:'WebPage'|'CollectionPage'|'ContactPage';children:ReactNode}){
 const t=(key:string)=>content[key];
 const url=siteUrl+path;
 const schema={'@context':'https://schema.org','@graph':[{'@type':type,'@id':url+'#webpage',url,name:title,description,isPartOf:{'@id':siteUrl+'/#website'},about:{'@id':siteUrl+'/#organization'}},{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:siteUrl+'/'},{'@type':'ListItem',position:2,name:title,item:url}]}]};
 return <main className="th-home th-category-page"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(schema)}}/><header className="th-wrap th-category-header"><Link href="/" className="th-category-brand">AMAANI</Link><Link href="/products">{t("shared.text1")}</Link></header><div className="th-wrap th-section"><nav className="th-category-breadcrumb" aria-label="Breadcrumb"><Link href="/">{t("shared.text2")}</Link> / {title}</nav><h1>{title}</h1><p className="th-category-intro">{description}</p>{children}</div><footer className="th-wrap th-category-header"><Link href="/">AMAANI</Link><Link href="/food-sourcing">{t("shared.text3")}</Link><Link href="/contact">{t("shared.text4")}</Link></footer></main>;
}
