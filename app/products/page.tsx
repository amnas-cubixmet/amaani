import Link from 'next/link';
import PublicPage from '../PublicPage';
import {pageMetadata} from '../seo';
import categories from '../seo-categories.json';
import '../trading-home.css';
const title='Food & Commodity Categories';
const description='Explore six food and commodity enquiry categories and prepare your business sourcing requirements.';
export const metadata=pageMetadata(title+' | AMAANI',description,'/products');
export default function Products(){return <PublicPage title={title} description={description} path="/products" type="CollectionPage"><div className="th-catalog-links">{categories.map(c=><Link key={c.key} href={'/products/'+c.slug}><h2>{c.name}</h2><p>{c.intro}</p></Link>)}</div></PublicPage>}
