import Link from 'next/link';
import PublicPage from '../PublicPage';
import {pageMetadata} from '../seo';

import '../trading-home.css';
import {getSiteContent} from '../site-content-server';
import {siteCategories,phoneLink,waLink,quoteText} from '../site-content';
export const dynamic='force-dynamic';
export async function generateMetadata(){const content=await getSiteContent();return pageMetadata(content["catalogue.seoTitle"],content["catalogue.seoDescription"],"/products")}
export default async function Products(){const content=await getSiteContent();const t=(key:string)=>content[key];const title=t("catalogue.title"),description=t("catalogue.intro");const categories=siteCategories(content);return <PublicPage content={content} title={title} description={description} path="/products" type="CollectionPage"><div className="th-catalog-links">{categories.map(c=><Link key={c.key} href={'/products/'+c.slug}><h2>{c.name}</h2><p>{c.intro}</p></Link>)}</div></PublicPage>}
