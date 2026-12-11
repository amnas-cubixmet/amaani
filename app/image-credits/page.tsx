import type {Metadata} from 'next';
import photos from '../trading-photos.json';
import '../trading-home.css';
import {getSiteContent} from '../site-content-server';
export const dynamic='force-dynamic';

export const metadata:Metadata={title:'Image credits | AMAANI',robots:{index:false,follow:true}};

export default async function ImageCredits(){const content=await getSiteContent();const t=(key:string)=>content[key];
 return <main className="th-home"><div className="th-wrap th-section th-credit-page">
 <a href="/" className="th-credit-link">{t('credits.back')}</a>
 <h1>{t('credits.heading')}</h1>
 <p>Product illustrations and representative photography do not depict verified AMAANI inventory, facilities or shipments. Wikimedia Commons photos may be cropped or resized. Their original licenses remain applicable.</p>
 <ul>{Object.entries(photos).map(([key,photo])=><li key={key}><a href={photo.source}>{photo.alt}</a> — {photo.author}, <a href={photo.license}>{photo.licenseLabel}</a></li>)}</ul>
 </div></main>;
}
